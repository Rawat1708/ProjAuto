package com.projauto.service;

import com.projauto.entity.User;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendPasswordSetupEmail(User user, String resetLink) {
        String subject = "Welcome to ProjAuto – Set Your Password";
        String body = buildEmailHtml(
                user.getFirstName() != null ? user.getFirstName() : user.getUserLoginName(),
                "You have been added as a <strong>Company Administrator</strong> on ProjAuto.<br>" +
                "Click the button below to set your password and activate your account.",
                "Set My Password",
                resetLink,
                "This link will expire in 24 hours. If you did not expect this email, please ignore it."
        );
        sendHtmlEmail(user.getEmailId(), subject, body);
    }

    public void sendPasswordResetEmail(User user, String resetLink) {
        String subject = "ProjAuto – Password Reset Request";
        String body = buildEmailHtml(
                user.getFirstName() != null ? user.getFirstName() : user.getUserLoginName(),
                "We received a request to reset the password for your ProjAuto account.<br>" +
                "Click the button below to choose a new password.",
                "Reset My Password",
                resetLink,
                "This link will expire in 24 hours. If you did not request a password reset, you can safely ignore this email."
        );
        sendHtmlEmail(user.getEmailId(), subject, body);
    }

    private void sendHtmlEmail(String to, String subject, String htmlBody) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            helper.setFrom("ProjAuto <adityarana1140@gmail.com>");
            mailSender.send(message);
            log.info("Email sent to {}: {}", to, subject);
        } catch (MessagingException e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
            throw new RuntimeException("Failed to send email: " + e.getMessage(), e);
        }
    }

    private String buildEmailHtml(String recipientName, String messageHtml, String buttonText, String buttonUrl, String footerNote) {
        return "<!DOCTYPE html>" +
               "<html lang='en'><head><meta charset='UTF-8'>" +
               "<meta name='viewport' content='width=device-width, initial-scale=1.0'>" +
               "<title>ProjAuto</title></head>" +
               "<body style='margin:0;padding:0;background:#f4f6f9;font-family:Arial,Helvetica,sans-serif;'>" +
               "<table width='100%' cellpadding='0' cellspacing='0' bgcolor='#f4f6f9'><tr><td align='center' style='padding:40px 20px;'>" +
               "<table width='600' cellpadding='0' cellspacing='0' style='background:#ffffff;border-radius:10px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);'>" +
               // Header
               "<tr><td style='background:#1E3A5F;padding:30px 40px;text-align:center;'>" +
               "<h1 style='margin:0;color:#F0B429;font-size:28px;font-weight:800;letter-spacing:2px;'>PROJ<span style='color:#ffffff;'>AUTO</span></h1>" +
               "<p style='margin:6px 0 0;color:#a8c4e0;font-size:13px;letter-spacing:1px;'>Project Management Platform</p>" +
               "</td></tr>" +
               // Body
               "<tr><td style='padding:40px 40px 30px;'>" +
               "<p style='margin:0 0 16px;color:#333;font-size:16px;'>Hello, <strong>" + escapeHtml(recipientName) + "</strong></p>" +
               "<p style='margin:0 0 28px;color:#555;font-size:15px;line-height:1.7;'>" + messageHtml + "</p>" +
               "<table cellpadding='0' cellspacing='0' width='100%'><tr><td align='center' style='padding:10px 0 30px;'>" +
               "<a href='" + buttonUrl + "' style='display:inline-block;background:#F0B429;color:#1E3A5F;text-decoration:none;padding:15px 40px;border-radius:6px;font-size:16px;font-weight:700;letter-spacing:0.5px;'>▶ " + buttonText + "</a>" +
               "</td></tr></table>" +
               "<p style='margin:0 0 8px;color:#888;font-size:13px;'>Or copy this link into your browser:</p>" +
               "<p style='margin:0;background:#f4f6f9;border-radius:4px;padding:10px 14px;font-size:12px;color:#555;word-break:break-all;'>" + escapeHtml(buttonUrl) + "</p>" +
               "</td></tr>" +
               // Divider
               "<tr><td style='padding:0 40px;'><hr style='border:none;border-top:1px solid #eee;'></td></tr>" +
               // Footer
               "<tr><td style='padding:20px 40px 30px;text-align:center;'>" +
               "<p style='margin:0 0 8px;color:#aaa;font-size:12px;'>" + escapeHtml(footerNote) + "</p>" +
               "<p style='margin:0;color:#ccc;font-size:11px;'>© 2025 ProjAuto. All rights reserved.</p>" +
               "</td></tr>" +
               "</table></td></tr></table>" +
               "</body></html>";
    }

    private String escapeHtml(String text) {
        if (text == null) return "";
        return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }
}
