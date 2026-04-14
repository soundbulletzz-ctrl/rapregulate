/**
 * Curated rap line starters organized by mood.
 * Used for the "AI Assist" feature in LyricStudio.
 * Each line is a prompt/starter the user can remix and make their own.
 */

export const RAP_LINES = {
  anger: [
    "All this pressure buildin' up, I'm about to break free /",
    "They said I couldn't do it, now watch what I achieve /",
    "Anger in my chest but I'm usin' it as fuel /",
    "Can't hold me down no more, I'm breakin' every rule /",
    "The fire in my eyes ain't hatred, it's my drive /",
    "Every time they doubt me, that's the reason I survive /",
    "Rage turned into rhythm, pain turned into art /",
    "Used to let it consume me, now it's healin' my heart /",
    "They pushed me to the edge but I found my solid ground /",
    "The loudest thing I've ever done is turn my pain to sound /",
  ],
  stress: [
    "Hundred thoughts at once, my mind won't let me rest /",
    "Pressure from all sides but I'm passin' every test /",
    "Deadline after deadline, still I rise above /",
    "Anxiety is heavy but my spirit's tough enough /",
    "I breathe in deep and let the beat slow down my mind /",
    "Too much on my plate but I take it one step at a time /",
    "The weight of the world can't crush what I've become /",
    "Stress is just a signal that I'm close to overcoming /",
    "When everything feels heavy, the music lifts me up /",
    "Every storm I've weathered made me trust myself to grow /",
  ],
  sadness: [
    "Tears I never showed are in every word I write /",
    "Lonely in the crowd but the music understands /",
    "Lost someone important, still carrying the love /",
    "Some nights hit different when the silence gets too loud /",
    "Pain ain't permanent but right now it's real and deep /",
    "I let the sadness speak 'cause healing starts with truth /",
    "Blue days don't last forever, seen the sky turn bright /",
    "Every scar I carry is a story of my strength /",
    "Crying ain't a weakness, it's releasing what you hold /",
    "The darkest chapter doesn't have to be the whole story /",
  ],
  focus: [
    "Locked in, dialed in, nobody can break my zone /",
    "Clarity so sharp I cut through everything I've known /",
    "Vision crystal clear, the goal is right in front of me /",
    "No distractions now, my purpose is my only sound /",
    "Focused like a laser, every step is calculated /",
    "They can't stop the wave when you're completely dedicated /",
    "Mind sharp, flow clear, I move with intention /",
    "Every word I write is fuel for my ascension /",
    "In the zone, on code, the rhythm keeps me balanced /",
    "Purpose in my pen, the beat is my foundation /",
  ],
  calm: [
    "Peace inside my chest where the chaos used to be /",
    "Found my center now, just me and this melody /",
    "Breathe it in, breathe it out, let the stillness fill the room /",
    "Storm has passed, I'm standing in the calm that followed through /",
    "Easy in my soul, the music is my home /",
    "Grateful for the quiet, grateful for this flow /",
    "Settled in my skin, no rush, I'm right on time /",
    "Let the rhythm be the anchor when the world won't stay still /",
    "I release what I can't hold, I keep what makes me whole /",
    "This moment right here is enough, I'm exactly where I need to be /",
  ],
  neutral: [
    "Just me on the mic, no agenda, just the truth /",
    "Somewhere in the middle, still figuring things out /",
    "Day by day I'm writing my own story /",
    "Not too high, not too low, just present in the flow /",
    "Observer of my mind, I'm watchin' thoughts roll by /",
    "Real talk, no filter, this is who I am today /",
    "Honest with myself in every bar I lay /",
    "Progress isn't always loud, sometimes it's just showing up /",
    "Growth looks different every day and that's completely fine /",
    "I show up as I am, that's more than enough /",
  ],
};

/**
 * Generic starters for any mood
 */
export const UNIVERSAL_STARTERS = [
  "My name is [name], I'm from [place], this is my story /",
  "They said I'd never make it but I'm standing here today /",
  "Every lesson learned became the bars I had to say /",
  "This ain't just rap, this is therapy on a beat /",
  "I put my truth in every line so I can finally breathe /",
  "From the bottom looking up, I see exactly where I'm going /",
  "The microphone is mine, the stage is my release /",
  "I write because the words are what I couldn't say out loud /",
];

/**
 * Get N random lines for a given mood
 */
export function getAssistLines(moodId, count = 3) {
  const moodLines = RAP_LINES[moodId] || RAP_LINES.neutral;
  const allLines = [...moodLines, ...UNIVERSAL_STARTERS];
  const shuffled = allLines.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export default RAP_LINES;
