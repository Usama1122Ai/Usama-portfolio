const OWNER_EMAIL = "usama.razzaq8877@gmail.com";

function doPost(e) {
  try {
    const data = e.parameter || {};
    const name = cleanText(data.name);
    const email = cleanText(data.email);
    const subject = cleanText(data.subject);
    const message = cleanText(data.message);
    const source = cleanText(data.source);
    const submittedAt = cleanText(data.submitted_at);
    const website = cleanText(data.website);

    if (website) {
      return jsonResponse({ ok: true });
    }

    if (!name || !email || !subject || !message || !isValidEmail(email)) {
      return jsonResponse({ ok: false, error: "Invalid form submission" }, 400);
    }

    MailApp.sendEmail({
      to: OWNER_EMAIL,
      replyTo: email,
      subject: `Portfolio contact: ${subject}`,
      body:
        `New portfolio contact form submission\n\n` +
        `Name: ${name}\n` +
        `Email: ${email}\n` +
        `Subject: ${subject}\n` +
        `Submitted: ${submittedAt}\n` +
        `Source: ${source}\n\n` +
        `Message:\n${message}`,
    });

    MailApp.sendEmail({
      to: email,
      subject: "Thanks for contacting Usama Razzaq",
      body:
        `Hi ${name},\n\n` +
        `Thanks for reaching out. I received your message and will get back to you soon.\n\n` +
        `Your message:\n${message}\n\n` +
        `Best,\nUsama Razzaq`,
    });

    return jsonResponse({ ok: true });
  } catch (error) {
    return jsonResponse({ ok: false, error: error.message }, 500);
  }
}

function cleanText(value) {
  return String(value || "").trim().replace(/\r/g, "");
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
