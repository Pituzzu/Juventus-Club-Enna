import express from "express";
import { createServer as createViteServer } from "vite";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for Contact Form
  app.post("/api/contact", async (req, res) => {
    const { name, surname, email, message } = req.body;

    if (!name || !surname || !email || !message) {
      return res.status(400).json({ error: "Tutti i campi sono obbligatori." });
    }

    // SMTP Configuration
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_SECURE === "true", // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    try {
      await transporter.sendMail({
        from: `"${name} ${surname}" <${process.env.SMTP_USER}>`, // sender address
        to: process.env.CONTACT_RECEIVER_EMAIL || "jcdenna@gmail.com", // list of receivers
        subject: `Nuovo Messaggio dal Sito: ${name} ${surname}`, // Subject line
        text: `Nome: ${name}\nCognome: ${surname}\nEmail: ${email}\n\nMessaggio:\n${message}`, // plain text body
        replyTo: email,
      });

      res.status(200).json({ success: true, message: "Messaggio inviato con successo!" });
    } catch (error) {
      console.error("Errore invio email:", error);
      res.status(500).json({ error: "Errore durante l'invio del messaggio. Riprova più tardi." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile("dist/index.html", { root: "." });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
