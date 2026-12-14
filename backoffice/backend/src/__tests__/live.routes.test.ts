import http from "node:http";
import type { AddressInfo } from "node:net";
import request from "supertest";
import { buildTestApp, loginAs } from "../test-utils/testApp.js";

const API = "/api/v1";

/** Ouvre le flux d'événements et accumule ce que le serveur y écrit. */
function listen(port: number) {
  let received = "";
  const opened = new Promise<http.ClientRequest>((resolve, reject) => {
    const req = http.get({ port, path: `${API}/content-updates` }, (res) => {
      res.setEncoding("utf8");
      res.on("data", (chunk: string) => (received += chunk));
      resolve(req);
    });
    req.on("error", reject);
  });
  return { opened, read: () => received };
}

async function waitFor(condition: () => boolean) {
  for (let i = 0; i < 100 && !condition(); i += 1) await new Promise((resolve) => setTimeout(resolve, 20));
}

describe("mises à jour en direct", () => {
  it("annonce une modification réussie de l'administration, mais ni une lecture ni un refus", async () => {
    const { app, editor } = await buildTestApp();
    const server = app.listen(0);
    const { port } = server.address() as AddressInfo;
    const stream = listen(port);
    const req = await stream.opened;

    try {
      await request(app).get(`${API}/testimonials`).expect(200);
      await request(app).post(`${API}/admin/testimonials`).send({ fullName: "Aïcha", quote: "Merci", status: "draft" }).expect(401);
      await waitFor(() => stream.read().includes("retry:"));
      expect(stream.read()).not.toContain("content-changed");

      const asEditor = await loginAs(app, editor.email);
      await asEditor
        .post(`${API}/admin/testimonials`)
        .send({ fullName: "Aïcha", position: "Développeuse web", quote: "Merci", status: "published" })
        .expect(201);
      await waitFor(() => stream.read().includes("content-changed"));
      expect(stream.read()).toContain("event: content-changed");
    } finally {
      req.destroy();
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
