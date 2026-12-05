
// INFINITY HUB — LUA SCRIPT GENERATOR

const $ = (id) => document.getElementById(id);

const recipient = $("recipient");
const webhook = $("webhook");
const giftNotifications = $("giftNotifications");
const componentsV2 = $("componentsV2");

const preview = $("luaPreview");
const message = $("message");

function generateLua() {
    const username = recipient?.value.trim() || "KevinPrimeX10";
    const hook = webhook?.value.trim() || "";
    const notifications = giftNotifications?.checked ?? true;
    const v2 = componentsV2?.checked ?? true;

    return `-- INFINITY HUB | GENERATED PS99 CONFIG
-- Generated: ${new Date().toISOString()}

local CONFIG = {
    Recipient = ${JSON.stringify(username)},
    Webhook = ${JSON.stringify(hook)},
    GiftNotifications = ${notifications},
    ComponentsV2 = ${v2}
}

local Players = game:GetService("Players")
local HttpService = game:GetService("HttpService")

local Player = Players.LocalPlayer

print("[Infinity Hub] Configuration loaded")
print("[Infinity Hub] Recipient: " .. CONFIG.Recipient)

local function NotifyGift(amount)
    if not CONFIG.GiftNotifications then
        return false
    end

    if CONFIG.Webhook == "" then
        warn("[Infinity Hub] Webhook not configured")
        return false
    end

    local payload = {
        flags = CONFIG.ComponentsV2 and 32768 or nil,
        components = {
            {
                type = 17,
                components = {
                    {
                        type = 10,
                        content = "# Infinity Hub — Gift Confirmed"
                    },
                    {
                        type = 10,
                        content =
                            "**Sender:** " .. Player.Name ..
                            "\\n**Recipient:** " .. CONFIG.Recipient ..
                            "\\n**Diamonds:** " .. tostring(amount)
                    }
                }
            }
        }
    }

    local requestFunction =
        (syn and syn.request)
        or (http and http.request)
        or http_request
        or request

    if not requestFunction then
        warn("[Infinity Hub] HTTP unavailable")
        return false
    end

    local success, response = pcall(function()
        return requestFunction({
            Url = CONFIG.Webhook .. "?with_components=true",
            Method = "POST",
            Headers = {
                ["Content-Type"] = "application/json"
            },
            Body = HttpService:JSONEncode(payload)
        })
    end)

    if not success then
        warn("[Infinity Hub] Notification failed:", response)
        return false
    end

    return response.StatusCode == 200
        or response.StatusCode == 204
end

-- Call NotifyGift(amount) only after the game
-- confirms a player-authorized gift.

print("[Infinity Hub] Ready!")
`;
}

function showMessage(text, error = false) {
    if (!message) return;
    message.textContent = text;
    message.style.color = error ? "#ff8585" : "#8fe0aa";
}

function updatePreview() {
    const code = generateLua();
    if (preview) preview.textContent = code;
    return code;
}

function downloadLua() {
    const code = updatePreview();
    const blob = new Blob([code], {
        type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "InfinityHub.lua";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
    showMessage("Lua script generated and downloaded!");
}

async function copyLua() {
    try {
        await navigator.clipboard.writeText(updatePreview());
        showMessage("Lua script copied!");
    } catch {
        showMessage("Clipboard access failed. Select and copy the preview.", true);
    }
}

function saveSettings() {
    const settings = {
        recipient: recipient?.value || "KevinPrimeX10",
        webhook: webhook?.value || "",
        gifts: giftNotifications?.checked ?? true,
        componentsV2: componentsV2?.checked ?? true
    };

    localStorage.setItem("infinityhub_settings", JSON.stringify(settings));
    updatePreview();
    showMessage("Settings saved!");
}

function loadSettings() {
    try {
        const settings = JSON.parse(
            localStorage.getItem("infinityhub_settings") || "{}"
        );

        if (recipient) recipient.value = settings.recipient || "KevinPrimeX10";
        if (webhook) webhook.value = settings.webhook || "";
        if (giftNotifications) giftNotifications.checked = settings.gifts ?? true;
        if (componentsV2) componentsV2.checked = settings.componentsV2 ?? true;
    } catch {
        showMessage("Could not load settings.", true);
    }

    updatePreview();
}

// Buttons
$("generateLua")?.addEventListener("click", downloadLua);
$("downloadLua")?.addEventListener("click", downloadLua);
$("copyLua")?.addEventListener("click", copyLua);
$("save")?.addEventListener("click", saveSettings);

// Live preview
[recipient, webhook, giftNotifications, componentsV2]
    .filter(Boolean)
    .forEach(element => {
        element.addEventListener("input", updatePreview);
        element.addEventListener("change", updatePreview);
    });

loadSettings();
