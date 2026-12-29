const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const app = require("../app");
const { Item } = require("../models/Item");

const sampleItem = {
  _id: "507f1f77bcf86cd799439011",
  itemName: "Blue notebook",
  description: "A notebook with a blue cover.",
  reportType: "Lost",
  category: "Books",
  location: "Library",
  reportDate: "2026-12-29T00:00:00.000Z",
  studentName: "Test Student",
  rollNumber: "TEST-01",
  contactEmail: "student@example.com",
  status: "Open",
};

const originalMethods = {};
let server;
let baseUrl;
let lastFilter;
let createCalls = 0;

before(async () => {
  for (const method of [
    "create",
    "find",
    "countDocuments",
    "findById",
    "findByIdAndUpdate",
    "findByIdAndDelete",
  ]) {
    originalMethods[method] = Item[method];
  }

  Item.create = async (data) => {
    createCalls += 1;
    return { ...sampleItem, ...data, status: data.status || "Open" };
  };
  Item.find = (filter) => {
    lastFilter = filter;
    return {
      sort() { return this; },
      skip() { return this; },
      limit() { return this; },
      lean: async () => [sampleItem],
    };
  };
  Item.countDocuments = async () => 1;
  Item.findById = () => ({ lean: async () => sampleItem });
  Item.findByIdAndUpdate = () => ({ lean: async () => ({ ...sampleItem, status: "Claimed" }) });
  Item.findByIdAndDelete = async () => sampleItem;

  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  for (const [method, original] of Object.entries(originalMethods)) {
    Item[method] = original;
  }
});

test("health endpoint reports an unavailable database without a connection", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), {
    status: "unavailable",
    database: "disconnected",
  });
});

test("item creation rejects unsupported fields before writing", async () => {
  const response = await fetch(`${baseUrl}/api/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...sampleItem, admin: true }),
  });

  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /Unsupported field/);
  assert.equal(createCalls, 0);
});

test("item creation defaults to Open and list search safely treats input as text", async () => {
  const createResponse = await fetch(`${baseUrl}/api/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      itemName: sampleItem.itemName,
      description: sampleItem.description,
      reportType: sampleItem.reportType,
      category: sampleItem.category,
      location: sampleItem.location,
      reportDate: sampleItem.reportDate,
      studentName: sampleItem.studentName,
      rollNumber: sampleItem.rollNumber,
      contactEmail: sampleItem.contactEmail,
    }),
  });

  assert.equal(createResponse.status, 201);
  assert.equal((await createResponse.json()).item.status, "Open");

  const listResponse = await fetch(
    `${baseUrl}/api/items?itemName=${encodeURIComponent("blue[bag]")}&reportType=Lost`
  );
  assert.equal(listResponse.status, 200);
  assert.equal((await listResponse.json()).total, 1);
  assert.equal(lastFilter.reportType, "Lost");
  const searchPattern = new RegExp(lastFilter.itemName.$regex, lastFilter.itemName.$options);
  assert.equal(searchPattern.test("blue[bag]"), true);
  assert.equal(searchPattern.test("bluebag"), false);
});
