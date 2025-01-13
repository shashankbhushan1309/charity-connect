import sql from "@/app/api/utils/sql";

// Create a new donation
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      donor_name,
      donor_contact,
      item_type,
      quantity,
      area,
      pickup_time,
      description,
      image_url,
    } = body;

    if (
      !donor_name ||
      !donor_contact ||
      !item_type ||
      !quantity ||
      !area ||
      !pickup_time
    ) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const result = await sql`
      INSERT INTO donations (donor_name, donor_contact, item_type, quantity, area, pickup_time, description, image_url)
      VALUES (${donor_name}, ${donor_contact}, ${item_type}, ${quantity}, ${area}, ${pickup_time}, ${description}, ${image_url || null})
      RETURNING *
    `;

    return Response.json({ donation: result[0] }, { status: 201 });
  } catch (error) {
    console.error("Error creating donation:", error);
    return Response.json(
      { error: "Failed to create donation" },
      { status: 500 },
    );
  }
}

// List all donations with optional filters
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const area = searchParams.get("area");
    const item_type = searchParams.get("item_type");

    let query = "SELECT * FROM donations WHERE 1=1";
    const values = [];
    let paramCount = 0;

    if (status) {
      paramCount++;
      query += ` AND status = $${paramCount}`;
      values.push(status);
    }

    if (area) {
      paramCount++;
      query += ` AND LOWER(area) LIKE LOWER($${paramCount})`;
      values.push(`%${area}%`);
    }

    if (item_type) {
      paramCount++;
      query += ` AND LOWER(item_type) LIKE LOWER($${paramCount})`;
      values.push(`%${item_type}%`);
    }

    query += " ORDER BY created_at DESC";

    const donations = await sql(query, values);

    return Response.json({ donations });
  } catch (error) {
    console.error("Error fetching donations:", error);
    return Response.json(
      { error: "Failed to fetch donations" },
      { status: 500 },
    );
  }
}
