import { randomBytes } from "node:crypto";
import { Address } from "@ton/core";
import { verifyTelegramInitData } from "./referrals.js";

const TONCENTER_API = "https://toncenter.com/api/v3";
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

function firstRow(result) {
  return Array.isArray(result) ? result[0] : result;
}

function createMemo() {
  return "SD-" + randomBytes(12).toString("hex").toUpperCase();
}

function normalizeAddress(value) {
  return Address.parse(value).toRawString().toLowerCase();
}

export function createUsdtBalanceHandlers({
  database,
  botToken,
  toncenterApiKey,
  receiverAddress
}) {
  if (!database || !botToken || !toncenterApiKey || !receiverAddress) {
    throw new Error("USDT balance configuration is incomplete");
  }

  const normalizedReceiver = normalizeAddress(receiverAddress);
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

  return {
    profile
  };
}
