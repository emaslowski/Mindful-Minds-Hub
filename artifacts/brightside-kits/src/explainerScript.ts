/**
 * The script of the home-page explainer video, one entry per scene. The
 * `caption` is what appears under the picture, and it is the line to read when
 * you record your own narration.
 *
 * To add your voice, record each scene as its own clip and save the clips in
 * public/explainer/ as scene-01.m4a, scene-02.m4a … scene-11.m4a (.mp3 or .wav
 * work too; use the same format for every clip). The player finds them on its
 * own: each scene then lasts as long as your clip, and the video waits for a
 * click before playing so the sound is never blocked by the browser. Scenes
 * without a clip fall back to the `seconds` below with no narration.
 */
export interface SceneScript {
  id: string;
  /** How long the scene stays up when there is no recording for it. */
  seconds: number;
  caption: string;
}

export const EXPLAINER_AUDIO_DIR = '/explainer';

export const EXPLAINER_SCRIPT: SceneScript[] = [
  {
    id: 'title',
    seconds: 8,
    caption: 'The Brightside Wellness Project is a wellness website that students build themselves, and a full school year of lessons that shows them how.',
  },
  {
    id: 'why',
    seconds: 12,
    caption: 'It started in my classroom. After more than ten years of teaching, I watched my students’ struggles with mental health grow. They needed a place to feel understood, to find encouragement, and to see that other kids go through the same things.',
  },
  {
    id: 'hub',
    seconds: 10,
    caption: 'So we built the hub: a school website made by students, for students. Stories, podcasts, art, recipes, movement, gardening, music, games and more, in twelve centers.',
  },
  {
    id: 'how',
    seconds: 11,
    caption: 'Here is how it works. Students research, write, draw and record, then submit their work in the Student Studio. Teachers review it in the Command Center. Only then does it go live for the whole school.',
  },
  {
    id: 'safe',
    seconds: 12,
    caption: 'It is safe by design. Students sign in with their school Google accounts. Journals stay private, with an alert to the teacher only if an entry suggests a student may be at risk. Nothing is public until a teacher approves it.',
  },
  {
    id: 'year',
    seconds: 16,
    caption: 'The curriculum is a full school year: four units, fifty-six lessons, two a week for thirty-six weeks. Unit one builds the website and the team. Unit two looks inward at feelings, focus and balance. Unit three looks outward at kindness and community. Unit four is a production season that ends with a showcase night.',
  },
  {
    id: 'grades',
    seconds: 10,
    caption: 'It comes in an edition for each of grades three, four, five and six. Every edition follows the same four units. The labels, standards and teaching notes are written for that grade.',
  },
  {
    id: 'box',
    seconds: 10,
    caption: 'Every program ships with four parts: a teacher’s manual for the whole year, lesson slides for every lesson, four student workbooks per student, and twelve months of access to the hub.',
  },
  {
    id: 'who',
    seconds: 11,
    caption: 'Bring it to one classroom, a whole school, or a district. Add on-site professional development, where I come to your school, or the Site Assistant that helps teachers run the hub.',
  },
  {
    id: 'voices',
    seconds: 11,
    caption: 'But don’t take my word for it. Here is what students say: “It made me feel better about myself.” “It helped me cheer up on a bad day, and I love all the podcasts and art videos.”',
  },
  {
    id: 'end',
    seconds: 10,
    caption: 'Built by a teacher. Shaped by students. Choose the edition for your grade and bring Brightside to your classroom this year. Visit thebrightsidewellnessproject.com.',
  },
];
