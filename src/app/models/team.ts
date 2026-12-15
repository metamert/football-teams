export interface Team {
  id: string;
  name: string;
  country: string;
  league: string;
  founded: number;
  stadium: string;
  capacity: number;
  logoUrl: string;
  description: string;
  createdBy?: string;
}

/** The fields a user fills in on the "Add team" form. */
export type NewTeam = Omit<Team, 'id' | 'createdBy'>;

export const LEAGUES = [
  'Süper Lig',
  'Premier League',
  'La Liga',
  'Serie A',
  'Bundesliga',
  'Ligue 1',
  'Eredivisie',
  'Primeira Liga',
  'Allsvenskan',
  'Other',
] as const;
