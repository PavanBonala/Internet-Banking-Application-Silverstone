package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import com.InternetBankingApplication.Silverstone.Services.EmailService;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailServiceImpl.class);

    private final JavaMailSender mailSender;

    /* ────────────────────────────────────────────────────────────────
       OTP E-MAIL  — modern HTML with gradient card design
       ──────────────────────────────────────────────────────────────── */
    @Override
    public void sendOtpEmail(String toEmail, String otp) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");

            helper.setFrom("bank.silverstone@gmail.com", "Silverstone Banking");
            helper.setTo(toEmail);
            helper.setSubject("Your Silverstone OTP — " + otp + " (expires in 5 minutes)");

            String html = buildOtpHtml(otp, toEmail);
            helper.setText(html, true);

            mailSender.send(msg);

            // ── Terminal banner so developers can see the OTP in the console ──
            printOtpBanner(otp, toEmail);

            log.info("[EMAIL] OTP email dispatched → {}", toEmail);

        } catch (Exception ex) {
            log.error("[EMAIL] Failed to send OTP email to {}: {}", toEmail, ex.getMessage());
            // Still show in terminal even if mail fails
            printOtpBanner(otp, toEmail);
        }
    }

    /* ────────────────────────────────────────────────────────────────
       PASSWORD CHANGED CONFIRMATION E-MAIL
       ──────────────────────────────────────────────────────────────── */
    @Override
    public void sendPasswordChangedEmail(String toEmail, String customerName) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");

            helper.setFrom("bank.silverstone@gmail.com", "Silverstone Banking");
            helper.setTo(toEmail);
            helper.setSubject("Your Silverstone password has been changed");

            String html = buildPasswordChangedHtml(customerName);
            helper.setText(html, true);

            mailSender.send(msg);
            log.info("[EMAIL] Password-changed notification dispatched → {}", toEmail);

        } catch (Exception ex) {
            log.error("[EMAIL] Failed to send password-changed email to {}: {}", toEmail, ex.getMessage());
        }
    }

    /* ────────────────────────────────────────────────────────────────
       ACCOUNT STATEMENT E-MAIL  — full HTML statement email
       ──────────────────────────────────────────────────────────────── */
    @Override
    public void sendAccountStatementEmail(
            String toEmail,
            String customerName,
            String accountNumber,
            String accountType,
            String branchName,
            String ifscCode,
            String statementPeriod,
            String openingBalance,
            String closingBalance,
            String totalCredits,
            String totalDebits,
            List<Map<String, String>> transactions) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");

            helper.setFrom("bank.silverstone@gmail.com", "Silverstone Banking");
            helper.setTo(toEmail);
            helper.setSubject("Account Statement — " + accountNumber + " | Silverstone Banking");

            String html = buildStatementHtml(customerName, accountNumber, accountType,
                    branchName, ifscCode, statementPeriod,
                    openingBalance, closingBalance, totalCredits, totalDebits, transactions);
            helper.setText(html, true);

            mailSender.send(msg);
            log.info("[EMAIL] Account statement dispatched → {}", toEmail);

        } catch (Exception ex) {
            log.error("[EMAIL] Failed to send statement email to {}: {}", toEmail, ex.getMessage());
            throw new RuntimeException("Failed to send statement email: " + ex.getMessage());
        }
    }

    /* ════════════════════════════════════════════════════════════════
       PRIVATE HELPERS
       ════════════════════════════════════════════════════════════════ */

    private void printOtpBanner(String otp, String destination) {
        String line = "═".repeat(62);
        System.out.println("\n\u001B[93m" + line);
        System.out.println("  ✦  SILVERSTONE BANKING  —  ONE-TIME PASSWORD (OTP)");
        System.out.println(line);
        System.out.printf("  OTP       :  \u001B[97m\u001B[1m%-20s\u001B[0m\u001B[93m%n", otp);
        System.out.printf("  To        :  %-20s%n", destination);
        System.out.printf("  Expires   :  5 minutes from generation%n");
        System.out.println(line + "\u001B[0m\n");
    }

    /* ── Password Changed HTML ── */
    private String buildPasswordChangedHtml(String customerName) {
        String name = (customerName != null && !customerName.isBlank()) ? customerName : "Valued Customer";
        return "<!DOCTYPE html>" +
            "<html lang='en'><head><meta charset='UTF-8'><title>Password Changed</title></head>" +
            "<body style='margin:0;padding:0;background:#f4f6f9;font-family:\"Helvetica Neue\",Arial,sans-serif;'>" +
            "<table width='100%' cellpadding='0' cellspacing='0' style='background:#f4f6f9;padding:40px 0;'>" +
            "<tr><td align='center'>" +
            "<table width='560' cellpadding='0' cellspacing='0' style='background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);'>" +
            "<tr><td style='background:linear-gradient(135deg,#0f0f0f 0%,#1a1a2e 50%,#16213e 100%);padding:36px 48px;text-align:center;'>" +
            "<div style='color:#fff;font-size:20px;font-weight:800;letter-spacing:3px;'>SILVERSTONE</div>" +
            "<div style='color:rgba(255,255,255,0.55);font-size:11px;letter-spacing:2px;margin-top:4px;'>TRANSACTION BANKING</div>" +
            "</td></tr>" +
            "<tr><td style='padding:40px 48px;'>" +
            "<p style='color:#111;font-size:15px;margin:0 0 12px;'>Dear <strong>" + escapeHtml(name) + "</strong>,</p>" +
            "<p style='color:#444;font-size:14px;line-height:1.7;margin:0 0 20px;'>" +
            "Your Silverstone Online Banking password has been <strong>successfully changed</strong>. " +
            "This change was completed on " + java.time.LocalDate.now().format(java.time.format.DateTimeFormatter.ofPattern("MMMM d, yyyy")) + ".</p>" +
            "<div style='background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:16px 20px;margin:20px 0;'>" +
            "<span style='color:#166534;font-size:14px;font-weight:600;'>✓  Password updated successfully</span>" +
            "</div>" +
            "<p style='color:#444;font-size:13.5px;line-height:1.7;margin:0 0 20px;'>" +
            "If you did not make this change, please contact our support team immediately at " +
            "<a href='tel:18004227338' style='color:#1d4ed8;'>1-800-422-7338</a> or visit your nearest Silverstone branch.</p>" +
            "<p style='color:#888;font-size:12px;margin:24px 0 0;border-top:1px solid #e5e7eb;padding-top:18px;'>" +
            "Silverstone Banking, N.A. &bull; 100 Banking Plaza, Mumbai 400001 &bull; silverstone.com<br>" +
            "This is an automated notification. Please do not reply to this email.</p>" +
            "</td></tr></table></td></tr></table>" +
            "</body></html>";
    }

    private String escapeHtml(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }

    /* ── OTP HTML ── */
    private String buildOtpHtml(String otp, String toEmail) {
        return "<!DOCTYPE html>" +
            "<html lang='en'><head><meta charset='UTF-8'><meta name='viewport' content='width=device-width,initial-scale=1'>" +
            "<title>Your Silverstone OTP</title></head>" +
            "<body style='margin:0;padding:0;background:#f4f6f9;font-family:\"Helvetica Neue\",Arial,sans-serif;'>" +
            "  <table width='100%' cellpadding='0' cellspacing='0' style='background:#f4f6f9;padding:40px 0;'>" +
            "    <tr><td align='center'>" +
            "      <table width='580' cellpadding='0' cellspacing='0' style='background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);'>" +
            // Header gradient
            "        <tr>" +
            "          <td style='background:linear-gradient(135deg,#0f0f0f 0%,#1a1a2e 50%,#16213e 100%);padding:40px 48px;text-align:center;'>" +
            "            <div style='color:rgba(255,255,255,0.95);font-size:22px;font-weight:800;letter-spacing:3px;'>SILVERSTONE</div>" +
            "            <div style='color:rgba(255,255,255,0.55);font-size:10px;letter-spacing:5px;margin-top:4px;'>TRANSACTION BANKING</div>" +
            "          </td>" +
            "        </tr>" +
            // Body
            "        <tr>" +
            "          <td style='padding:48px;'>" +
            "            <p style='margin:0 0 8px;color:#555;font-size:13px;text-transform:uppercase;letter-spacing:2px;'>Security Code</p>" +
            "            <h1 style='margin:0 0 24px;font-size:28px;font-weight:800;color:#111;'>Your One-Time Password</h1>" +
            "            <p style='color:#555;font-size:15px;line-height:1.7;margin:0 0 32px;'>" +
            "              Please use the code below to complete your login. This code is valid for <strong>5 minutes</strong> and can only be used once." +
            "            </p>" +
            // OTP box
            "            <div style='background:#f8fafc;border:2px solid #e2e8f0;border-radius:10px;padding:28px;text-align:center;margin:0 0 32px;'>" +
            "              <div style='font-size:48px;font-weight:900;letter-spacing:12px;color:#111;font-family:\"Courier New\",monospace;'>" + otp + "</div>" +
            "              <div style='color:#888;font-size:12px;margin-top:12px;'>One-Time Password · Do not share</div>" +
            "            </div>" +
            "            <div style='background:#fff8e1;border-left:4px solid #f59e0b;padding:16px 20px;border-radius:6px;margin:0 0 32px;'>" +
            "              <strong style='color:#92400e;'>⚠ Security Notice:</strong>" +
            "              <span style='color:#78350f;font-size:13px;'> Silverstone will never ask for your OTP via phone or chat. If you did not request this, please change your password immediately.</span>" +
            "            </div>" +
            "            <p style='color:#aaa;font-size:12px;border-top:1px solid #f0f0f0;padding-top:24px;'>Sent to: " + toEmail + "</p>" +
            "          </td>" +
            "        </tr>" +
            // Footer
            "        <tr>" +
            "          <td style='background:#f8fafc;padding:24px 48px;border-top:1px solid #e2e8f0;'>" +
            "            <p style='color:#aaa;font-size:11px;text-align:center;margin:0;'>" +
            "              © 2025 Silverstone Banking, N.A. All rights reserved. &nbsp;|&nbsp;" +
            "              100 Banking Plaza, Mumbai 400001 &nbsp;|&nbsp; 1-800-SILVER-1" +
            "            </p>" +
            "          </td>" +
            "        </tr>" +
            "      </table>" +
            "    </td></tr>" +
            "  </table>" +
            "</body></html>";
    }

    /* ── Statement HTML ── */
    private String buildStatementHtml(
            String customerName, String accountNumber, String accountType,
            String branchName, String ifscCode, String statementPeriod,
            String openingBalance, String closingBalance,
            String totalCredits, String totalDebits,
            List<Map<String, String>> transactions) {

        StringBuilder txRows = new StringBuilder();
        if (transactions == null || transactions.isEmpty()) {
            txRows.append("<tr><td colspan='5' style='text-align:center;color:#888;padding:24px;'>No transactions found for this period.</td></tr>");
        } else {
            for (Map<String, String> tx : transactions) {
                String type   = tx.getOrDefault("type", "");
                boolean isCredit = "DEPOSIT".equals(type) || "INTEREST".equals(type);
                String amtColor = isCredit ? "#15803d" : "#dc2626";
                String sign    = isCredit ? "+" : "−";
                txRows.append("<tr style='border-bottom:1px solid #f0f0f0;'>")
                      .append("<td style='padding:12px 8px;color:#555;font-size:13px;'>").append(tx.getOrDefault("date","—")).append("</td>")
                      .append("<td style='padding:12px 8px;font-size:13px;color:#222;'>").append(tx.getOrDefault("referenceId","—")).append("</td>")
                      .append("<td style='padding:12px 8px;font-size:13px;color:#444;max-width:220px;'>").append(tx.getOrDefault("description","—")).append("</td>")
                      .append("<td style='padding:12px 8px;font-size:12px;color:#777;text-align:center;'>")
                          .append("<span style='background:").append(isCredit?"#dcfce7":"#fee2e2").append(";color:").append(amtColor)
                          .append(";padding:2px 10px;border-radius:20px;font-weight:700;'>").append(type.replace("_"," ")).append("</span></td>")
                      .append("<td style='padding:12px 8px;font-size:14px;font-weight:700;color:").append(amtColor).append(";text-align:right;'>")
                          .append(sign).append("₹").append(tx.getOrDefault("amount","0")).append("</td>")
                      .append("</tr>");
            }
        }

        return "<!DOCTYPE html><html lang='en'><head><meta charset='UTF-8'>" +
            "<title>Account Statement — Silverstone Banking</title></head>" +
            "<body style='margin:0;padding:0;background:#f4f6f9;font-family:\"Helvetica Neue\",Arial,sans-serif;'>" +
            "<table width='100%' cellpadding='0' cellspacing='0' style='background:#f4f6f9;padding:40px 0;'>" +
            "<tr><td align='center'>" +
            "<table width='680' cellpadding='0' cellspacing='0' style='background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);'>" +
            // Header
            "<tr><td style='background:linear-gradient(135deg,#0f0f0f,#1a1a2e,#16213e);padding:40px 48px;'>" +
            "  <div style='display:flex;justify-content:space-between;align-items:flex-start;'>" +
            "    <div>" +
            "      <div style='color:#fff;font-size:24px;font-weight:900;letter-spacing:3px;'>SILVERSTONE</div>" +
            "      <div style='color:rgba(255,255,255,0.5);font-size:10px;letter-spacing:5px;margin-top:4px;'>TRANSACTION BANKING, N.A.</div>" +
            "    </div>" +
            "    <div style='text-align:right;'>" +
            "      <div style='color:rgba(255,255,255,0.6);font-size:11px;letter-spacing:1px;'>ACCOUNT STATEMENT</div>" +
            "      <div style='color:#fff;font-size:13px;font-weight:700;margin-top:4px;'>" + statementPeriod + "</div>" +
            "    </div>" +
            "  </div>" +
            "</td></tr>" +
            // Customer info
            "<tr><td style='background:#f8fafc;padding:32px 48px;border-bottom:1px solid #e2e8f0;'>" +
            "  <table width='100%' cellpadding='0' cellspacing='0'>" +
            "    <tr>" +
            "      <td style='width:50%;vertical-align:top;'>" +
            "        <div style='font-size:11px;color:#888;letter-spacing:2px;text-transform:uppercase;margin-bottom:6px;'>Account Holder</div>" +
            "        <div style='font-size:18px;font-weight:800;color:#111;'>" + customerName + "</div>" +
            "        <div style='font-size:13px;color:#555;margin-top:8px;'>" + accountType.replace("_"," ") + " Account</div>" +
            "      </td>" +
            "      <td style='width:50%;vertical-align:top;text-align:right;'>" +
            "        <div style='font-size:11px;color:#888;letter-spacing:2px;text-transform:uppercase;margin-bottom:6px;'>Account Details</div>" +
            "        <div style='font-size:16px;font-weight:700;color:#111;font-family:monospace;'>" + accountNumber + "</div>" +
            "        <div style='font-size:12px;color:#777;margin-top:6px;'>Branch: " + branchName + "</div>" +
            "        <div style='font-size:12px;color:#777;margin-top:2px;'>IFSC: <strong>" + ifscCode + "</strong></div>" +
            "      </td>" +
            "    </tr>" +
            "  </table>" +
            "</td></tr>" +
            // Summary cards
            "<tr><td style='padding:32px 48px;border-bottom:1px solid #e2e8f0;'>" +
            "  <div style='font-size:11px;color:#888;letter-spacing:2px;text-transform:uppercase;margin-bottom:20px;'>Account Summary</div>" +
            "  <table width='100%' cellpadding='0' cellspacing='0'>" +
            "    <tr>" +
            buildSummaryCard("Opening Balance",     openingBalance, "#111") +
            buildSummaryCard("Total Credits",       "+" + totalCredits, "#15803d") +
            buildSummaryCard("Total Debits",        "−" + totalDebits, "#dc2626") +
            buildSummaryCard("Closing Balance",     closingBalance, "#111") +
            "    </tr>" +
            "  </table>" +
            "</td></tr>" +
            // Transactions table
            "<tr><td style='padding:32px 48px;'>" +
            "  <div style='font-size:11px;color:#888;letter-spacing:2px;text-transform:uppercase;margin-bottom:20px;'>Transaction Details</div>" +
            "  <table width='100%' cellpadding='0' cellspacing='0' style='border-collapse:collapse;'>" +
            "    <thead>" +
            "      <tr style='background:#111;'>" +
            "        <th style='padding:12px 8px;color:#fff;font-size:11px;text-align:left;font-weight:600;letter-spacing:1px;'>DATE</th>" +
            "        <th style='padding:12px 8px;color:#fff;font-size:11px;text-align:left;font-weight:600;letter-spacing:1px;'>REFERENCE</th>" +
            "        <th style='padding:12px 8px;color:#fff;font-size:11px;text-align:left;font-weight:600;letter-spacing:1px;'>DESCRIPTION</th>" +
            "        <th style='padding:12px 8px;color:#fff;font-size:11px;text-align:center;font-weight:600;letter-spacing:1px;'>TYPE</th>" +
            "        <th style='padding:12px 8px;color:#fff;font-size:11px;text-align:right;font-weight:600;letter-spacing:1px;'>AMOUNT</th>" +
            "      </tr>" +
            "    </thead>" +
            "    <tbody>" + txRows + "</tbody>" +
            "  </table>" +
            "</td></tr>" +
            // Footer
            "<tr><td style='background:#0f0f0f;padding:28px 48px;'>" +
            "  <p style='color:rgba(255,255,255,0.4);font-size:11px;margin:0;text-align:center;line-height:1.8;'>" +
            "    © 2025 Silverstone Banking, N.A. · All rights reserved.<br>" +
            "    100 Banking Plaza, Mumbai 400001 · Toll-Free: 1-800-422-7338 · silverstone.com<br>" +
            "    This is a system-generated statement. No signature is required." +
            "  </p>" +
            "</td></tr>" +
            "</table></td></tr></table></body></html>";
    }

    private String buildSummaryCard(String label, String value, String valueColor) {
        return "<td style='padding:0 8px 0 0;width:25%;vertical-align:top;'>" +
               "  <div style='background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:20px;text-align:center;'>" +
               "    <div style='font-size:11px;color:#888;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;'>" + label + "</div>" +
               "    <div style='font-size:18px;font-weight:800;color:" + valueColor + ";'>₹" + value + "</div>" +
               "  </div>" +
               "</td>";
    }
}
