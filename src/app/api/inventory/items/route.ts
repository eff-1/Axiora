import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { eventBus } from "@/lib/events/bus";

// Helper — resolve orgId from session or fallback
async function getOrgId(): Promise<string | null> {
  try {
    const session = await auth();
    if (session?.user?.orgId) return session.user.orgId;
  } catch {}
  const org = await prisma.organization.findFirst();
  return org?.id ?? null;
}

function deriveStatus(stock: number, reorderLevel: number) {
  if (stock <= 0) return "OUT_OF_STOCK" as const;
  if (stock <= reorderLevel) return "LOW_STOCK" as const;
  return "IN_STOCK" as const;
}

export async function GET(req: Request) {
  try {
    const orgId = await getOrgId();
    if (!orgId) return NextResponse.json({ success: false, error: "Organization not found" }, { status: 400 });

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") ?? "";
    const category = searchParams.get("category") ?? "";

    const items = await prisma.inventoryItem.findMany({
      where: {
        orgId,
        ...(search ? { OR: [{ name: { contains: search, mode: "insensitive" } }, { sku: { contains: search, mode: "insensitive" } }] } : {}),
        ...(category ? { category: { equals: category, mode: "insensitive" } } : {}),
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, items });
  } catch (error) {
    console.error("[InventoryAPI] GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch inventory" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const orgId = await getOrgId();
    if (!orgId) return NextResponse.json({ success: false, error: "Organization not found" }, { status: 400 });

    const body = await req.json();
    const { name, sku, category, stock, reorderLevel, unitPrice, supplier, description } = body;

    if (!name || !sku) {
      return NextResponse.json({ success: false, error: "Name and SKU are required" }, { status: 400 });
    }

    const numStock = Number(stock ?? 0);
    const numReorder = Number(reorderLevel ?? 10);
    const status = deriveStatus(numStock, numReorder);

    const item = await prisma.inventoryItem.create({
      data: {
        orgId,
        name,
        sku,
        category: category ?? "General",
        description,
        stock: numStock,
        reorderLevel: numReorder,
        unitPrice: Number(unitPrice ?? 0),
        supplier,
        status,
      },
    });

    // Emit low stock event when applicable
    if (status === "LOW_STOCK" || status === "OUT_OF_STOCK") {
      eventBus.emit("inventory.low_stock", {
        orgId,
        itemId: item.id,
        sku: item.sku,
        name: item.name,
        currentStock: item.stock,
        reorderLevel: item.reorderLevel,
      });
    }

    // Audit log
    await prisma.auditLog.create({
      data: { orgId, action: "INVENTORY_ITEM_CREATED", resource: "InventoryItem", details: JSON.stringify({ id: item.id, name: item.name, sku: item.sku }) },
    });

    return NextResponse.json({ success: true, item });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return NextResponse.json({ success: false, error: "An item with this SKU already exists" }, { status: 409 });
    }
    console.error("[InventoryAPI] POST error:", error);
    return NextResponse.json({ success: false, error: "Failed to create item" }, { status: 500 });
  }
}
