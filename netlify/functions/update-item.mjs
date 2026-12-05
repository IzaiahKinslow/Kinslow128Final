// UPDATE: changes the title and build of one item (the stats stay the same).
// The browser calls this at /api/update-item and sends { id: 5, title: "...", build: "..." }

import { getDatabase } from "@netlify/database";

const db = getDatabase();

export default async function handler(req) {
  const data = await req.json();

  await db.sql`UPDATE items SET title = ${data.title}, build = ${data.build} WHERE id = ${data.id}`;

  return Response.json({ message: "Item updated" });
}

export const config = { path: "/api/update-item" };
