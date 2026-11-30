import { randomBytes, randomUUID } from "node:crypto";
import { Address, beginCell, Cell } from "@ton/core";
import { verifyTelegramInitData } from "./referrals.js";

const TONCENTER_API = "https" + "://" + "toncenter.com/api/v3";
const TON_USDT_MASTER =
  "EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs";
const MIN_DEPOSIT = 0.10;
const DEPOSIT_LIFETIME_MINUTES = 30;

function send(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8"
  });
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 16384) {
      throw new Error("Request body too large");
    }
  }
  return JSON.parse(body || "{}");
}

function createMemo() {
  return "SD-" + randomBytes(12).toString("hex").toUpperCase();
}

function normalizeAddress(value) {
  return Address.parse(value).toRawString().toLowerCase();
}


async function getSenderJettonWallet(walletAddress, apiKey) {
  const ownerCell = beginCell()
    .storeAddress(Address.parse(walletAddress))
    .endCell();

  const response = await fetch(
    "https" + "://" + "toncenter.com/api/v2/runGetMethod",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey
      },
      body: JSON.stringify({
        address: TON_USDT_MASTER,
        method: "get_wallet_address",
        stack: [
          ["tvm.Slice", ownerCell.toBoc().toString("base64")]
        ]
      })
    }
  );

  if (!response.ok) {
    throw new Error("TON Center error: " + response.status);
  }

  const data = await response.json();
  const item = data.result?.stack?.[0];
  const bocValue = Array.isArray(item) ? item[1] : null;
  const boc =
    typeof bocValue === "string"
      ? bocValue
      : typeof bocValue?.bytes === "string"
        ? bocValue.bytes
        : null;

  if (!data.ok || !boc) {
    throw new Error("Sender USDT Jetton Wallet BOC is missing or invalid");
  }

  const address = Cell.fromBoc(
    Buffer.from(boc, "base64")
  )[0].beginParse().loadAddress();

  return address.toString({ bounceable: true });
}

export function createUsdtBalanceHandlers({
  database,
  botToken,
  toncenterApiKey,
  receiverAddress,
  prices,
  packages,
  telegram,
  adminId
}) {
  if (!database || !botToken || !toncenterApiKey || !receiverAddress) {
    throw new Error("USDT balance configuration is incomplete");
  }

  const normalizedReceiver = normalizeAddress(receiverAddress);
  const friendlyReceiver = Address.parse(receiverAddress).toString({
    bounceable: false
  });
  const normalizedMaster = normalizeAddress(TON_USDT_MASTER);

  async function getUser(req) {
    const data = await readBody(req);
    return verifyTelegramInitData(data.initData, botToken);
  }

  async function profile(req, res) {
    try {
      const user = await getUser(req);
      if (!user?.id) {
        return send(res, 401, { error: "Invalid Telegram data" });
      }

      const result = await database(
        "rpc/get_usdt_balance",
        "POST",
        { p_telegram_id: user.id }
      );

      return send(res, 200, {
        telegram_id: user.id,
        username: user.username || null,
        balance: result ?? "0.000000"
      });
    } catch (error) {
      console.error("USDT profile error:", error);
      return send(res, 500, { error: "Could not load USDT balance" });
    }
  }

  async function createDeposit(req, res) {
    try {
      const data = await readBody(req);
      const user = verifyTelegramInitData(data.initData, botToken);

      if (!user?.id) {
        return send(res, 401, { error: "Invalid Telegram data" });
      }

      const amountText = String(data.amount ?? "").trim();

      if (!/^\d+(?:\.\d{1,6})?$/.test(amountText)) {
        return send(res, 400, {
          error: "Enter a valid USDT amount with up to 6 decimal places"
        });
      }

      const amount = Number(amountText);

      if (!Number.isFinite(amount) || amount < MIN_DEPOSIT) {
        return send(res, 400, {
          error: "Minimum deposit is 0.10 USDT"
        });
      }

      let walletAddress;
      try {
        walletAddress = Address.parse(
          String(data.walletAddress || "")
        ).toString({ bounceable: false });
      } catch {
        return send(res, 400, {
          error: "Invalid TON wallet address"
        });
      }

      const senderJettonWallet = await getSenderJettonWallet(
        walletAddress,
        toncenterApiKey
      );

      const memo = createMemo();
      const expiresAt = new Date(
        Date.now() + DEPOSIT_LIFETIME_MINUTES * 60 * 1000
      ).toISOString();

      const result = await database(
        "rpc/create_usdt_deposit",
        "POST",
        {
          p_telegram_id: user.id,
          p_memo: memo,
          p_expected_amount: amountText,
          p_expires_at: expiresAt
        }
      );

      if (!result?.success || !result?.deposit_id) {
        throw new Error("Could not create USDT deposit record");
      }

      return send(res, 200, {
        success: true,
        deposit_id: result.deposit_id,
        amount: result.amount,
        memo: result.memo,
        expires_at: result.expires_at,
        receiver_address: friendlyReceiver,
        sender_jetton_wallet: senderJettonWallet,
        network: "TON Mainnet",
        currency: "USDT",
        minimum_amount: MIN_DEPOSIT
      });
    } catch (error) {
      console.error("USDT deposit creation error:", error);
      return send(res, 500, {
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }


  async function purchase(req, res) {
    try {
      const data = await readBody(req);
      const user = verifyTelegramInitData(data.initData, botToken);

      if (!user?.id) {
        return send(res, 401, { error: "Invalid Telegram data" });
      }

      const stars = Number(data.stars);

      if (
        !Number.isInteger(stars) ||
        !packages.includes(stars) ||
        !Object.prototype.hasOwnProperty.call(prices, stars)
      ) {
        return send(res, 400, { error: "Invalid Stars package" });
      }

      const requestId = String(data.requestId || "").trim();

      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requestId)) {
        return send(res, 400, { error: "Invalid request ID" });
      }

      const amount = Number(prices[stars]);

      const result = await database(
        "rpc/purchase_usdt_balance",
        "POST",
        {
          p_request_id: requestId,
          p_telegram_id: user.id,
          p_username: user.username || null,
          p_stars: stars,
          p_amount: amount.toFixed(2)
        },
        "return=representation"
      );

      if (!result?.success || !result?.order_id) {
        throw new Error("USDT purchase RPC returned an invalid result");
      }

      let notificationPending = false;
      const claimToken = randomUUID();

      try {
        const claim = await database(
          "rpc/claim_balance_order_notification",
          "POST",
          {
            p_order_id: result.order_id,
            p_claim_token: claimToken
          },
          "return=representation"
        );

        if (claim?.status === "claimed") {
          if (!adminId || typeof telegram !== "function") {
            throw new Error("Admin notification is not configured");
          }

          const escapeHtml = (value) =>
            String(value ?? "")
              .replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;");

          const message =
            "🛒 <b>Нова покупка за USDT-балансом</b>\n\n" +
            "⭐ <b>Stars:</b> " + stars + "\n" +
            "💰 <b>Списано:</b> " + amount.toFixed(2) + " USDT\n" +
            "💳 <b>Залишок:</b> " + escapeHtml(result.balance) + " USDT\n" +
            "👤 <b>Покупець:</b> @" + escapeHtml(user.username || "Не вказаний") + "\n" +
            "🆔 <b>Telegram ID:</b> <code>" + escapeHtml(user.id) + "</code>\n" +
            "🧾 <b>Замовлення:</b> <code>" + escapeHtml(result.order_id) + "</code>\n\n" +
            "Статус: очікує ручної видачі Stars.";

          const telegramResult = await telegram("sendMessage", {
            chat_id: adminId,
            text: message,
            parse_mode: "HTML"
          });

          if (!telegramResult?.ok) {
            throw new Error("Admin Telegram notification failed");
          }

          const completed = await database(
            "rpc/complete_balance_order_notification",
            "POST",
            {
              p_order_id: result.order_id,
              p_claim_token: claimToken
            },
            "return=representation"
          );

          if (completed !== true) {
            throw new Error("Could not confirm admin notification in database");
          }
        } else if (claim?.status === "busy") {
          notificationPending = true;
        } else if (claim?.status !== "notified") {
          throw new Error(
            "Unexpected notification claim status: " +
            String(claim?.status)
          );
        }
      } catch (notificationError) {
        notificationPending = true;
        console.error(
          "USDT purchase admin notification error:",
          notificationError
        );
      }

      return send(res, 200, {
        success: true,
        duplicate: Boolean(result.duplicate),
        order_id: result.order_id,
        stars,
        amount: amount.toFixed(2),
        balance: result.balance,
        status: result.status,
        notification_pending: notificationPending
      });
    } catch (error) {
      console.error("USDT balance purchase error:", error);

      if (String(error.message || "").includes("Insufficient USDT balance")) {
        return send(res, 409, { error: "Insufficient USDT balance" });
      }

      return send(res, 500, {
        error: "Could not purchase Stars with USDT balance"
      });
    }
  }


  return {
    profile,
    createDeposit,
    purchase
  };
}
