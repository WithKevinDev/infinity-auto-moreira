
const $ = id => document.getElementById(id);

function generateLua() {
    const recipient = $("recipient")?.value.trim() || "KevinPrimeX10";
    const webhook = $("webhook")?.value.trim() || "";
    const gifts = $("giftNotifications")?.checked ?? true;
    const v2 = $("componentsV2")?.checked ?? true;

    return `-- INFINITY HUB | GENERATED LUA
local CONFIG = {
    Recipient = ${JSON.stringify(recipient)},
    Webhook = ${JSON.stringify(webhook)},
    GiftNotifications = ${gifts},
    ComponentsV2 = ${v2}
}

local Players = game:GetService("Players")
local HttpService = game:GetService("HttpService")
local Player = Players.LocalPlayer

print("[Infinity Hub] Loaded")
print("[Infinity Hub] Recipient: " .. CONFIG.Recipient)

local function NotifyGift(amount)
    if not CONFIG.GiftNotifications or CONFIG.Webhook == "" then
        return false
    end

    local requestFunction =
        (syn and syn.request)
        or (http and http.request)
        or http_request
        or request

    if not requestFunction then
        warn("[Infinity Hub] HTTP unavailable")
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
                        content = "**Sender:** " .. Player.Name ..
                            "\\n**Recipient:** " .. CONFIG.Recipient ..
                            "\\n**Diamonds:** " .. tostring(amount)
                    }
                }
            }
        }
    }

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

    local status = response.StatusCode or response.Status
    return status == 200 or status == 204
end

-- Notify only after a player-confirmed gift.
print("[Infinity Hub] Ready!")
`;
}

function updatePreview() {
    const output = $("luaPreview");
    if (output) output.textContent = generateLua();
}

function downloadLua() {
    const blob = new Blob([generateLua()], {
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
}

async function copyLua() {
    try {
        await navigator.clipboard.writeText(generateLua());
        alert("Lua script copied!");
    } catch {
        alert("Copy failed. Select the preview code manually.");
    }
}

function saveSettings() {
    const config = {
        recipient: $("recipient")?.value || "KevinPrimeX10",
        webhook: $("webhook")?.value || "",
        gifts: $("giftNotifications")?.checked ?? true,
        componentsV2: $("componentsV2")?.checked ?? true
    };

    localStorage.setItem("infinityhub_settings", JSON.stringify(config));
}

function loadSettings() {
    try {
        const config = JSON.parse(
            localStorage.getItem("infinityhub_settings") || "{}"
        );

        if ($("recipient")) $("recipient").value = config.recipient || "KevinPrimeX10";
        if ($("webhook")) $("webhook").value = config.webhook || "";
        if ($("giftNotifications")) $("giftNotifications").checked = config.gifts ?? true;
        if ($("componentsV2")) $("componentsV2").checked = config.componentsV2 ?? true;
    } catch (error) {
        console.error("Settings loading failed:", error);
    }

    updatePreview();
}

$("generateLua")?.addEventListener("click", downloadLua);
$("downloadLua")?.addEventListener("click", downloadLua);
$("copyLua")?.addEventListener("click", copyLua);
$("save")?.addEventListener("click", () => {
    saveSettings();
    updatePreview();
});

["recipient", "webhook", "giftNotifications", "componentsV2"]
    .forEach(id => {
        $(id)?.addEventListener("input", updatePreview);
        $(id)?.addEventListener("change", updatePreview);
    });

loadSettings();
