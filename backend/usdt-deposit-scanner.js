import { Address, Cell } from "@ton/core";

const TONCENTER_API = "https" + "://toncenter.com/api/v3";
const TON_USDT_MASTER =
  "EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs";

const PAGE_SIZE = 1000;

function normalizeAddress(value) {
  return Address.parse(value).toRawString().toLowerCase();
}

function decodeMemo(payload) {
  if (typeof payload !== "string" || !payload) {
    return null;
  }

  try {
    const cells = Cell.fromBoc(Buffer.from(payload, "base64"));

    if (!cells.length) return null;

    const slice = cells[0].beginParse();

    if (slice.remainingBits < 32) return null;
    if (slice.loadUint(32) !== 0) return null;

    const memo = slice.loadStringTail();

    return /^SD-[A-F0-9]{24}$/.test(memo) ? memo : null;
  } catch {
    return null;
  }
}

function decimalToMicro(value) {
  const text = String(value);

  if (!/^\d+(?:\.\d{1,6})?$/.test(text)) {
    return null;
  }

  const [whole, fraction = ""] = text.split(".");
  return BigInt(whole) * 1000000n +
    BigInt(fraction.padEnd(6, "0"));
}

function microToDecimal(value) {
  const amount = BigInt(value);
  const whole = amount / 1000000n;
  const fraction = String(amount % 1000000n).padStart(6, "0");

  return `${whole}.${fraction}`;
}

export function createUsdtDepositScanner({
  database,
  toncenterApiKey,
  receiverAddress
}) {
  if (!database || !toncenterApiKey || !receiverAddress) {
    throw new Error("USDT deposit scanner configuration is incomplete");
  }

  const normalizedReceiver = normalizeAddress(receiverAddress);
  const normalizedMaster = normalizeAddress(TON_USDT_MASTER);

  let scanRunning = false;

  async function fetchTransfers(startUtime, offset) {
    const params = new URLSearchParams({
      owner_address: normalizedReceiver,
      jetton_master: normalizedMaster,
      direction: "in",
      start_utime: String(startUtime),
      limit: String(PAGE_SIZE),
      offset: String(offset),
      sort: "asc"
    });

    const response = await fetch(
      `${TONCENTER_API}/jetton/transfers?${params}`,
      {
        headers: {
          "X-API-Key": toncenterApiKey,
          Accept: "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error(
        `TON Center HTTP ${response.status}: ${await response.text()}`
      );
    }

    const result = await response.json();

    if (!Array.isArray(result.jetton_transfers)) {
      throw new Error("Invalid TON Center transfers response");
    }

    return result.jetton_transfers;
  }

  async function scanPendingDeposits() {
    if (scanRunning) {
      return { skipped: true };
    }

    scanRunning = true;

    try {
      const deposits = await database(
        "usdt_deposits?select=id,memo,expected_amount,created_at&status=eq.pending&expires_at=gt." + encodeURIComponent(new Date().toISOString()) + "&order=created_at.asc&limit=10000"
      );

      if (!Array.isArray(deposits) || deposits.length === 0) {
        return { pending: 0, scanned: 0, credited: 0 };
      }

      const pendingByMemo = new Map();

      for (const deposit of deposits) {
        const expectedMicro = decimalToMicro(deposit.expected_amount);

        if (
          expectedMicro === null ||
          !/^SD-[A-F0-9]{24}$/.test(deposit.memo)
        ) {
          continue;
        }

        pendingByMemo.set(deposit.memo, {
          id: deposit.id,
          expectedMicro
        });
      }

      const oldestCreatedAt = Date.parse(deposits[0].created_at);

      if (!Number.isFinite(oldestCreatedAt)) {
        throw new Error("Invalid pending deposit creation date");
      }

      const startUtime = Math.max(
        0,
        Math.floor(oldestCreatedAt / 1000) - 5
      );

      let offset = 0;
      let scanned = 0;
      let credited = 0;

      while (true) {
        const transfers = await fetchTransfers(startUtime, offset);

        scanned += transfers.length;

        for (const transfer of transfers) {
          try {
            if (transfer.transaction_aborted !== false) continue;

            if (
              normalizeAddress(transfer.destination) !== normalizedReceiver
            ) {
              continue;
            }

            if (
              normalizeAddress(transfer.jetton_master) !== normalizedMaster
            ) {
              continue;
            }

            const memo = decodeMemo(transfer.forward_payload);
            if (!memo) continue;

            const deposit = pendingByMemo.get(memo);
            if (!deposit) continue;

            const rawAmount = String(transfer.amount);
            if (!/^\d+$/.test(rawAmount)) continue;
            const actualMicro = BigInt(rawAmount);
            if (actualMicro !== deposit.expectedMicro) continue;

            if (
              typeof transfer.transaction_hash !== "string" ||
              !transfer.transaction_hash.trim()
            ) {
              continue;
            }

            const result = await database(
              "rpc/confirm_usdt_deposit",
              "POST",
              {
                p_deposit_id: deposit.id,
                p_tx_hash: transfer.transaction_hash,
                p_actual_amount: microToDecimal(actualMicro)
              }
            );

            if (result?.success) {
              credited++;
              pendingByMemo.delete(memo);

              console.log(
                "USDT deposit credited:",
                deposit.id,
                microToDecimal(actualMicro)
              );
            } else if (result?.error === "deposit_expired") {
              pendingByMemo.delete(memo);
              console.log("USDT deposit expired:", deposit.id);
            }
          } catch (error) {
            console.error("USDT transfer processing error:", error.message);
          }
        }

        if (transfers.length < PAGE_SIZE) break;

        offset += transfers.length;
      }

      return {
        pending: deposits.length,
        scanned,
        credited
      };
    } finally {
      scanRunning = false;
    }
  }

  return { scanPendingDeposits };
}
