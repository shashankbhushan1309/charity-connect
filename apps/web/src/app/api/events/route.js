import sql from "@/app/api/utils/sql";

// Create a new event
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      ngo_name,
      event_title,
      event_type,
      description,
      location,
      event_date,
      contact_info,
      image_url,
    } = body;

    if (
      !ngo_name ||
      !event_title ||
      !event_type ||
      !description ||
      !location ||
      !event_date ||
      !contact_info
    ) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const result = await sql`
      INSERT INTO events (ngo_name, event_title, event_type, description, location, event_date, contact_info, image_url)
      VALUES (${ngo_name}, ${event_title}, ${event_type}, ${description}, ${location}, ${event_date}, ${contact_info}, ${image_url || null})
      RETURNING *
    `;

    return Response.json({ event: result[0] }, { status: 201 });
  } catch (error) {
    console.error("Error creating event:", error);
    return Response.json({ error: "Failed to create event" }, { status: 500 });
  }
}

// List all events with optional filters
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const event_type = searchParams.get("event_type");
    const location = searchParams.get("location");

    let query = "SELECT * FROM events WHERE 1=1";
    const values = [];
    let paramCount = 0;

    if (event_type) {
      paramCount++;
      query += ` AND LOWER(event_type) LIKE LOWER($${paramCount})`;
      values.push(`%${event_type}%`);
    }

    if (location) {
      paramCount++;
      query += ` AND LOWER(location) LIKE LOWER($${paramCount})`;
      values.push(`%${location}%`);
    }

    query += " ORDER BY event_date ASC";

    const events = await sql(query, values);

    return Response.json({ events });
  } catch (error) {
    console.error("Error fetching events:", error);
    return Response.json({ error: "Failed to fetch events" }, { status: 500 });
  }
}
