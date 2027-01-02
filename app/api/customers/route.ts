import { NextRequest, NextResponse } from "next/server";

import { supabase } from "../../../lib/supabase";
import { requireAdminAuth } from "@/lib/api-auth";

export const dynamic = 'force-dynamic';

// GET - Fetch customers with pagination or search by email
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "10");

  // Public: allow unauthenticated lookup by email only (used by booking form)
  const isPublicEmailLookup = !!email && !searchParams.has("page") && !searchParams.has("limit");
  if (!isPublicEmailLookup) {
    const authError = await requireAdminAuth();
    if (authError) return authError;
  }

  try {
    const offset = (page - 1) * limit;

    // If searching by email, return matching customer(s)
    if (email) {
      const { data: customers, error } = await supabase
        .from("customers")
        // Anyone can call this lookup, so it only confirms a match; the rest of
        // the record is for signed-in admins.
        .select(isPublicEmailLookup ? "id, email" : "*")
        .eq("email", email);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json({
        customers: customers || [],
        pagination: {
          page: 1,
          limit: customers?.length || 0,
          totalCount: customers?.length || 0,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      }, {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        },
      });
    }

    // Get total count for pagination
    const { count: totalCount, error: countError } = await supabase
      .from("customers")
      .select("*", { count: "exact", head: true });

    if (countError) {
      return NextResponse.json({ error: countError.message }, { status: 400 });
    }

    // Get paginated customers
    const { data: customers, error } = await supabase
      .from("customers")
      .select("*")
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const totalPages = Math.ceil((totalCount || 0) / limit);

    return NextResponse.json({
      customers,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    }, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// POST - Create new customer
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.name) {
      return NextResponse.json({ error: "Missing required field: name" }, { status: 400 });
    }

    if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
    }

    // Public booking: allow unauthenticated create only with limited fields (name, email, phone, address, customer_type)
    const allowedPublicKeys = ["name", "email", "phone", "address", "customer_type"];
    const isPublicBookingCreate =
      Object.keys(body).every((k) => allowedPublicKeys.includes(k)) &&
      Object.keys(body).length <= allowedPublicKeys.length;

    if (!isPublicBookingCreate) {
      const authError = await requireAdminAuth();
      if (authError) return authError;
    }

    const insertPayload = isPublicBookingCreate
      ? {
          name: body.name,
          email: body.email ?? null,
          phone: body.phone ?? null,
          address: body.address ?? null,
          customer_type: body.customer_type ?? "individual",
        }
      : body;

    const { data: customer, error } = await supabase
      .from("customers")
      .insert([insertPayload])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(customer, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
