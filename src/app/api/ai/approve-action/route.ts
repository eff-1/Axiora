import { NextResponse } from "next/server";
import { executeApprovedAction, type PendingAction } from "@/lib/ai/agent";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

/**
 * Universal action approval endpoint.
 * Handles all Write action types: email, customer, task, calendar, invoice.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Support both new format (action object) and legacy format (to/subject/text)
    let action: PendingAction;

    if (body.action && body.action.type) {
      // New format: structured action object
      action = body.action;
    } else if (body.to && body.subject) {
      // Legacy format: direct email fields (backwards compatible)
      action = {
        id: `legacy_${Date.now()}`,
        type: "email",
        title: `Send Email to ${body.to}`,
        description: "Email approved via legacy approval flow",
        data: {
          to: body.to,
          subject: body.subject,
          body: body.text || body.body || "",
        },
      };
    } else {
      return NextResponse.json(
        { success: false, error: "Invalid request. Provide an action object or email fields (to, subject, text)." },
        { status: 400 }
      );
    }

    // Get session for audit trail
    const session = await auth().catch(() => null);
    const org = await prisma.organization.findFirst();
    const orgId = session?.user?.orgId || org?.id || "";
    const userId = session?.user?.id;

    if (!orgId) {
      return NextResponse.json({ success: false, error: "Organization not found." }, { status: 400 });
    }

    // Execute the approved action
    const result = await executeApprovedAction(orgId, action, userId || undefined);

    return NextResponse.json({
      success: result.success,
      message: result.message,
      data: result.data || null,
      actionType: action.type,
    });
  } catch (error: any) {
    console.error("[ApproveActionAPI] Error:", error?.message);
    return NextResponse.json(
      { success: false, error: "Failed to execute approved action." },
      { status: 500 }
    );
  }
}
