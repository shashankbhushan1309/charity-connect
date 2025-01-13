import sql from "@/app/api/utils/sql";

// Get platform statistics
export async function GET() {
  try {
    const [stats] = await sql.transaction([
      sql`
        SELECT 
          COUNT(*) FILTER (WHERE status = 'available') as available_donations,
          COUNT(*) FILTER (WHERE status = 'claimed') as claimed_donations,
          COUNT(*) FILTER (WHERE status = 'collected') as collected_donations,
          COUNT(DISTINCT area) as areas_served
        FROM donations
      `,
      sql`
        SELECT COUNT(*) as total_events
        FROM events
      `,
    ]);

    return Response.json({
      availableDonations: parseInt(stats[0][0].available_donations),
      claimedDonations: parseInt(stats[0][0].claimed_donations),
      collectedDonations: parseInt(stats[0][0].collected_donations),
      areasServed: parseInt(stats[0][0].areas_served),
      totalEvents: parseInt(stats[1][0].total_events),
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return Response.json(
      { error: "Failed to fetch statistics" },
      { status: 500 },
    );
  }
}
