import sql from "@/app/api/utils/sql";

// NGO claims a donation
export async function POST(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { ngo_name, ngo_contact } = body;

    if (!ngo_name || !ngo_contact) {
      return Response.json({ error: "Missing NGO details" }, { status: 400 });
    }

    // Check if donation exists and is available
    const donation = await sql`
      SELECT * FROM donations WHERE id = ${id}
    `;

    if (donation.length === 0) {
      return Response.json({ error: "Donation not found" }, { status: 404 });
    }

    if (donation[0].status !== "available") {
      return Response.json(
        { error: "Donation is no longer available" },
        { status: 400 },
      );
    }

    // Update donation status and create claim record
    const [updatedDonation, claim] = await sql.transaction([
      sql`
        UPDATE donations 
        SET status = 'claimed' 
        WHERE id = ${id}
        RETURNING *
      `,
      sql`
        INSERT INTO donation_claims (donation_id, ngo_name, ngo_contact)
        VALUES (${id}, ${ngo_name}, ${ngo_contact})
        RETURNING *
      `,
    ]);

    return Response.json({
      donation: updatedDonation[0],
      claim: claim[0],
    });
  } catch (error) {
    console.error("Error claiming donation:", error);
    return Response.json(
      { error: "Failed to claim donation" },
      { status: 500 },
    );
  }
}
