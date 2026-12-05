
const fields = {
  recipient: document.getElementById("recipient"),
  webhook: document.getElementById("webhook"),
  giftNotifications: document.getElementById("giftNotifications"),
  componentsV2: document.getElementById("componentsV2")
};

const message = document.getElementById("message");

function getConfig() {
  return {
    recipient: fields.recipient.value.trim(),
    webhook: fields.webhook.value.trim(),
    notifications: {
      gifts: fields.giftNotifications.checked,
      componentsV2: fields.componentsV2.checked
    }
  };
}

function showMessage(text, error = false) {
  message.textContent = text;
  message.style.color = error ? "#ff8585" : "#8fe0aa";
}

function saveConfig() {
  const config = getConfig();

  if (!config.recipient) {
    showMessage("Enter a recipient username.", true);
    return;
  }

  if (config.webhook &&
      !/^https:\/\/discord\.com\/api\/webhooks\//.test(config.webhook)) {
    showMessage("Enter a valid Discord webhook URL.", true);
    return;
  }

  localStorage.setItem("infinityhub_config", JSON.stringify(config));
  showMessage("Settings saved successfully.");
}

function loadConfig() {
  const saved = localStorage.getItem("infinityhub_config");

  if (!saved) {
    fields.recipient.value = "KevinPrimeX10";
    return;
  }

  try {
    const config = JSON.parse(saved);

    fields.recipient.value = config.recipient || "";
    fields.webhook.value = config.webhook || "";
    fields.giftNotifications.checked =
      config.notifications?.gifts ?? true;
    fields.componentsV2.checked =
      config.notifications?.componentsV2 ?? true;
  } catch {
    showMessage("Could not load saved configuration.", true);
  }
}

function exportConfig() {
  const config = getConfig();

  if (!config.recipient) {
    showMessage("Enter a recipient username first.", true);
    return;
  }

  const blob = new Blob(
    [JSON.stringify(config, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "infinityhub-config.json";
  link.click();

  URL.revokeObjectURL(url);
  showMessage("Configuration exported.");
}

function resetConfig() {
  localStorage.removeItem("infinityhub_config");
  fields.recipient.value = "KevinPrimeX10";
  fields.webhook.value = "";
  fields.giftNotifications.checked = true;
  fields.componentsV2.checked = true;
  showMessage("Configuration reset.");
}

document.getElementById("save").addEventListener("click", saveConfig);
document.getElementById("export").addEventListener("click", exportConfig);
document.getElementById("reset").addEventListener("click", resetConfig);

loadConfig();
