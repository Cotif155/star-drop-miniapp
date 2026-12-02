import { verifyTelegramInitData } from "./referrals.js";

async function readBody(req) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 20000) throw new Error("Request body too large");
  }
  return JSON.parse(body || "{}");
}

function send(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8"
  });
  res.end(JSON.stringify(data));
}

function firstRow(result) {
  return Array.isArray(result) ? result[0] : result;
}

export function createPromoCodeHandlers({
  database,
  telegram,
  botToken,
  adminId
}) {
  async function authenticatedUser(req) {
    const data = await readBody(req);
    const user = verifyTelegramInitData(data.initData, botToken);
    return user?.id ? { user, data } : { user: null, data };
  }

  async function requireAdmin(req) {
    const auth = await authenticatedUser(req);
    if (!auth.user) return { error: "unauthorized" };
    if (String(auth.user.id) !== String(adminId)) {
      return { error: "forbidden" };
    }
    return auth;
  }

  async function status(req, res) {
    try {
      const { user } = await authenticatedUser(req);
      if (!user) return send(res, 401, { error: "unauthorized" });

      const claims = await database(
        "promo_claims?select=id,code,reward_stars,status,created_at,processed_at" +
        "&telegram_user_id=eq." + encodeURIComponent(user.id) +
        "&order=created_at.desc&limit=50"
      );

      return send(res, 200, {
        claims: Array.isArray(claims) ? claims : [],
        isAdmin: String(user.id) === String(adminId)
      });
    } catch (error) {
      console.error("Promo status error:", error);
      return send(res, 500, { error: "Could not load promo data" });
    }
  }

  async function redeem(req, res) {
    try {
      const { user, data } = await authenticatedUser(req);
      if (!user) return send(res, 401, { error: "unauthorized" });

      const code = String(data.code || "").trim().toUpperCase();
      if (!/^[A-Z0-9_-]{3,32}$/.test(code)) {
        return send(res, 400, { error: "invalid_code" });
      }

      const result = firstRow(await database(
        "rpc/redeem_promo_code",
        "POST",
        {
          p_telegram_id: user.id,
          p_username: user.username || null,
          p_first_name: user.first_name || null,
          p_code: code
        }
      ));

      if (!result?.success) {
        return send(res, 400, result || { error: "redeem_failed" });
      }

      let notificationPending = false;
      try {
        const notice = await telegram("sendMessage", {
          chat_id: adminId,
          text:
            "🎁 STARS DROP — активація промокоду\n\n" +
            "Промокод: " + result.code + "\n" +
            "Нагорода: " + result.reward_stars + " Stars\n" +
            "Username: @" + (user.username || "не вказаний") + "\n" +
            "Telegram ID: " + user.id + "\n" +
            "ID заявки: " + result.claim_id + "\n\n" +
            "Stars потрібно видати вручну."
        });
        if (!notice?.ok) notificationPending = true;
      } catch (error) {
        notificationPending = true;
        console.error("Promo notification error:", error);
      }

      return send(res, 200, {
        success: true,
        claimId: result.claim_id,
        rewardStars: result.reward_stars,
        notificationPending
      });
    } catch (error) {
      console.error("Promo redeem error:", error);
      return send(res, 500, { error: "Could not redeem promo code" });
    }
  }

  async function adminList(req, res) {
    try {
      const auth = await requireAdmin(req);
      if (auth.error) {
        return send(res, auth.error === "unauthorized" ? 401 : 403, {
          error: auth.error
        });
      }

      const [codes, claims] = await Promise.all([
        database("promo_codes?select=*&order=created_at.desc&limit=200"),
        database("promo_claims?select=*&order=created_at.desc&limit=300")
      ]);

      return send(res, 200, {
        codes: Array.isArray(codes) ? codes : [],
        claims: Array.isArray(claims) ? claims : []
      });
    } catch (error) {
      console.error("Promo admin list error:", error);
      return send(res, 500, { error: "Could not load admin data" });
    }
  }

  async function create(req, res) {
    try {
      const auth = await requireAdmin(req);
      if (auth.error) {
        return send(res, auth.error === "unauthorized" ? 401 : 403, {
          error: auth.error
        });
      }

      const code = String(auth.data.code || "").trim().toUpperCase();
      const reward = Number(auth.data.rewardStars);
      const max = Number(auth.data.maxActivations);

      if (!/^[A-Z0-9_-]{3,32}$/.test(code)) {
        return send(res, 400, { error: "invalid_code" });
      }
      if (!Number.isSafeInteger(reward) || reward < 1 || reward > 1000000) {
        return send(res, 400, { error: "invalid_reward" });
      }
      if (!Number.isSafeInteger(max) || max < 1 || max > 1000000) {
        return send(res, 400, { error: "invalid_limit" });
      }

      const rows = await database(
        "promo_codes?select=id,code,reward_stars,max_activations,activations_count,is_active,created_at",
        "POST",
        {
          code,
          reward_stars: reward,
          max_activations: max
        },
        "return=representation"
      );

      return send(res, 200, { success: true, promo: firstRow(rows) });
    } catch (error) {
      console.error("Promo create error:", error);
      const duplicate = String(error.message || "").includes("23505");
      return send(res, duplicate ? 409 : 500, {
        error: duplicate ? "code_exists" : "Could not create promo code"
      });
    }
  }

  async function updateCode(req, res) {
    try {
      const auth = await requireAdmin(req);
      if (auth.error) {
        return send(res, auth.error === "unauthorized" ? 401 : 403, {
          error: auth.error
        });
      }

      const id = String(auth.data.id || "");
      if (!/^[0-9a-f-]{36}$/i.test(id)) {
        return send(res, 400, { error: "invalid_id" });
      }

      if (typeof auth.data.isActive !== "boolean") {
        return send(res, 400, { error: "invalid_active_value" });
      }

      const rows = await database(
        "promo_codes?id=eq." + encodeURIComponent(id),
        "PATCH",
        { is_active: auth.data.isActive },
        "return=representation"
      );

      return send(res, 200, { success: true, promo: firstRow(rows) });
    } catch (error) {
      console.error("Promo update error:", error);
      return send(res, 500, { error: "Could not update promo code" });
    }
  }

  async function updateClaim(req, res) {
    try {
      const auth = await requireAdmin(req);
      if (auth.error) {
        return send(res, auth.error === "unauthorized" ? 401 : 403, {
          error: auth.error
        });
      }

      const id = String(auth.data.id || "");
      const status = String(auth.data.status || "");

      if (!/^[0-9a-f-]{36}$/i.test(id)) {
        return send(res, 400, { error: "invalid_id" });
      }
      if (!["completed", "declined"].includes(status)) {
        return send(res, 400, { error: "invalid_status" });
      }

      const rows = await database(
        "promo_claims?id=eq." + encodeURIComponent(id) +
        "&status=eq.pending",
        "PATCH",
        { status, processed_at: new Date().toISOString() },
        "return=representation"
      );

      return send(res, 200, { success: true, claim: firstRow(rows) || null });
    } catch (error) {
      console.error("Promo claim update error:", error);
      return send(res, 500, { error: "Could not update claim" });
    }
  }

  return { status, redeem, adminList, create, updateCode, updateClaim };
}
