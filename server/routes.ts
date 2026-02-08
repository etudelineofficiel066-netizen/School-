import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import { storage } from "./storage";
import { universities, filieres, ues, subjects } from "./data";
import { createHash } from "crypto";

function hashPassword(password: string): string {
  return createHash("sha256").update(password).digest("hex");
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ message: "Email et mot de passe requis" });
      }
      const existing = await storage.getUserByUsername(email);
      if (existing) {
        return res.status(409).json({ message: "Cet email est deja utilise" });
      }
      const user = await storage.createUser({
        username: email,
        password: hashPassword(password),
      });
      return res.json({
        id: user.id,
        email: user.username,
        isPremium: false,
      });
    } catch (error) {
      return res.status(500).json({ message: "Erreur serveur" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ message: "Email et mot de passe requis" });
      }
      const user = await storage.getUserByUsername(email);
      if (!user || user.password !== hashPassword(password)) {
        return res.status(401).json({ message: "Email ou mot de passe incorrect" });
      }
      return res.json({
        id: user.id,
        email: user.username,
        isPremium: false,
      });
    } catch (error) {
      return res.status(500).json({ message: "Erreur serveur" });
    }
  });

  app.get("/api/universities", (_req: Request, res: Response) => {
    return res.json(universities);
  });

  app.get("/api/filieres", (req: Request, res: Response) => {
    const { universityId } = req.query;
    if (universityId) {
      return res.json(filieres.filter((f) => f.universityId === universityId));
    }
    return res.json(filieres);
  });

  app.get("/api/ues", (req: Request, res: Response) => {
    const { filiereId, level } = req.query;
    let result = ues;
    if (filiereId) {
      result = result.filter((u) => u.filiereId === filiereId);
    }
    if (level) {
      result = result.filter((u) => u.level === level);
    }
    return res.json(result);
  });

  app.get("/api/subjects", (req: Request, res: Response) => {
    const { ueId } = req.query;
    if (ueId) {
      return res.json(subjects.filter((s) => s.ueId === ueId));
    }
    return res.json(subjects);
  });

  const httpServer = createServer(app);
  return httpServer;
}
