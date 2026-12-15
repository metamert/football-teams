// Adds 14 example teams to Firestore so the site is not empty.
//
// The security rules only let signed-in users write, so the script signs in first.
// Create a user in the Firebase console (Authentication > Users > Add user), then run:
//
//   SEED_EMAIL=you@example.com SEED_PASSWORD=yourpassword npm run seed
//
// It does nothing when the "teams" collection already has teams.

import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { addDoc, collection, getDocs, getFirestore, limit, query, serverTimestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBNEeeaifDwdxyk446UnqJofaZp9v-YWFY',
  authDomain: 'football-teams-c237b.firebaseapp.com',
  projectId: 'football-teams-c237b',
  storageBucket: 'football-teams-c237b.firebasestorage.app',
  messagingSenderId: '269118727384',
  appId: '1:269118727384:web:73a33094c9264bb6a763ad',
};

const W = 'https://thumb.wikimedia.org/wikipedia';
const teams = [
  { name: 'Galatasaray', country: 'Türkiye', league: 'Süper Lig', founded: 1905, stadium: 'RAMS Park', capacity: 52223,
    logoUrl: `${W}/commons/thumb/0/07/Galatasaray_S.K._Logo_2026_5-stars.svg/330px-Galatasaray_S.K._Logo_2026_5-stars.svg.png`,
    description: 'Istanbul club and the first Turkish team to win a UEFA competition, the UEFA Cup in 2000.' },
  { name: 'Fenerbahçe', country: 'Türkiye', league: 'Süper Lig', founded: 1907, stadium: 'Şükrü Saracoğlu Stadium', capacity: 47834,
    logoUrl: `${W}/en/thumb/3/39/Fenerbah%C3%A7e.svg/330px-Fenerbah%C3%A7e.svg.png`,
    description: 'Club from the Kadıköy district on the Asian side of Istanbul.' },
  { name: 'Beşiktaş', country: 'Türkiye', league: 'Süper Lig', founded: 1903, stadium: 'Tüpraş Stadium', capacity: 42445,
    logoUrl: `${W}/commons/thumb/d/da/BesiktasJK-Logo.svg/250px-BesiktasJK-Logo.svg.png`,
    description: 'The oldest of the big Istanbul clubs, playing by the Bosphorus.' },
  { name: 'Arsenal', country: 'England', league: 'Premier League', founded: 1886, stadium: 'Emirates Stadium', capacity: 60704,
    logoUrl: `${W}/en/thumb/5/53/Arsenal_FC.svg/330px-Arsenal_FC.svg.png`,
    description: 'North London club, famous for going a whole league season unbeaten in 2003–04.' },
  { name: 'Liverpool', country: 'England', league: 'Premier League', founded: 1892, stadium: 'Anfield', capacity: 61276,
    logoUrl: `${W}/en/thumb/0/0c/Liverpool_FC.svg/250px-Liverpool_FC.svg.png`,
    description: 'One of the most successful clubs in Europe, with several European Cups.' },
  { name: 'Manchester City', country: 'England', league: 'Premier League', founded: 1880, stadium: 'Etihad Stadium', capacity: 53400,
    logoUrl: `${W}/en/thumb/e/eb/Manchester_City_FC_badge.svg/330px-Manchester_City_FC_badge.svg.png`,
    description: 'Won the treble of league, FA Cup and Champions League in 2023.' },
  { name: 'Real Madrid', country: 'Spain', league: 'La Liga', founded: 1902, stadium: 'Santiago Bernabéu', capacity: 83186,
    logoUrl: `${W}/en/thumb/5/56/Real_Madrid_CF.svg/330px-Real_Madrid_CF.svg.png`,
    description: 'The club with the most European Cup and Champions League titles.' },
  { name: 'FC Barcelona', country: 'Spain', league: 'La Liga', founded: 1899, stadium: 'Spotify Camp Nou', capacity: 99354,
    logoUrl: `${W}/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/250px-FC_Barcelona_%28crest%29.svg.png`,
    description: 'Catalan club, known for its youth academy La Masia.' },
  { name: 'Bayern Munich', country: 'Germany', league: 'Bundesliga', founded: 1900, stadium: 'Allianz Arena', capacity: 75024,
    logoUrl: `${W}/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/330px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png`,
    description: 'The most successful club in German football.' },
  { name: 'Juventus', country: 'Italy', league: 'Serie A', founded: 1897, stadium: 'Allianz Stadium', capacity: 41507,
    logoUrl: `${W}/commons/thumb/e/ed/Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg/250px-Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg.png`,
    description: 'Club from Turin with the most Italian league titles.' },
  { name: 'Paris Saint-Germain', country: 'France', league: 'Ligue 1', founded: 1970, stadium: 'Parc des Princes', capacity: 47929,
    logoUrl: `${W}/en/thumb/a/a7/Paris_Saint-Germain_F.C..svg/330px-Paris_Saint-Germain_F.C..svg.png`,
    description: 'The capital club of France and its most successful in recent years.' },
  { name: 'Malmö FF', country: 'Sweden', league: 'Allsvenskan', founded: 1910, stadium: 'Eleda Stadion', capacity: 22500,
    logoUrl: `${W}/commons/thumb/e/ef/Malmo_FF_logo.svg/250px-Malmo_FF_logo.svg.png`,
    description: 'Sweden’s most successful club, finalist in the European Cup in 1979.' },
  { name: 'Ajax', country: 'Netherlands', league: 'Eredivisie', founded: 1900, stadium: 'Johan Cruijff ArenA', capacity: 55865,
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/0d/Logo_AFC_Ajax_%281928-1991%2C_2025-%29.png',
    description: 'Amsterdam club known for Total Football and its youth system.' },
  { name: 'Benfica', country: 'Portugal', league: 'Primeira Liga', founded: 1904, stadium: 'Estádio da Luz', capacity: 64642,
    logoUrl: `${W}/en/thumb/a/a2/SL_Benfica_logo.svg/330px-SL_Benfica_logo.svg.png`,
    description: 'Lisbon club and two-time European champion in the 1960s.' },
];

const email = process.env.SEED_EMAIL;
const password = process.env.SEED_PASSWORD;
if (!email || !password) {
  console.error('Set SEED_EMAIL and SEED_PASSWORD to a user from Firebase Authentication.');
  process.exit(1);
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const { user } = await signInWithEmailAndPassword(auth, email, password);
const teamsCollection = collection(db, 'teams');

const existing = await getDocs(query(teamsCollection, limit(1)));
if (!existing.empty) {
  console.log('The teams collection already has data. Nothing was added.');
  process.exit(0);
}

for (const team of teams) {
  await addDoc(teamsCollection, { ...team, createdBy: user.uid, createdAt: serverTimestamp() });
  console.log(`Added ${team.name}`);
}
console.log(`Done: ${teams.length} teams added.`);
process.exit(0);
