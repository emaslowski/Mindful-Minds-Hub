import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import { Link, useParams } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import { StudioLayout, StudioPage } from '@/components/studio/StudioLayout';
import { useRequireStudioRole } from '@/hooks/useStudioAuth';
import { useVideoProduction } from '@/hooks/useVideoProductions';
import { isEditorialGroup } from '@/lib/editorialRole';
import { isVideoProducer, videoProductions } from '@/lib/videoApi';
import {
  CARD_STYLES, EditorEngine, MUSIC_MOODS, editorSupported, formatTime, loadClip, newProject, totalDuration,
  type CardStyle, type Clip, type MusicMood, type Project,
} from '@/lib/videoEditorEngine';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  AlertTriangle, ArrowDown, ArrowUp, Check, Clapperboard, Download, Film, Loader2, Music, Pause, Play, Plus, Send, Trash2, Type, Upload, Volume2,
} from 'lucide-react';

const card = 'rounded-xl border border-[#d5cabe] bg-[#eee6d8] p-4';
const h2 = 'mb-3 flex items-center gap-2 font-serif text-base font-semibold text-[#453329]';
const field = 'bg-white border-[#d5cabe]';

export default function VideoEditor() {
  const { projectId: projectIdParam } = useParams<{ projectId?: string }>();
  const projectId = projectIdParam ? Number(projectIdParam) : null;
  const { user, isLoading } = useRequireStudioRole('student');
  const qc = useQueryClient();
  const isProducer = !!user && isVideoProducer(user.jobTitle);
  const isEditor = !!user && isEditorialGroup(user.jobTitle);
  const production = useVideoProduction(projectId ?? 0, user?.id, user?.jobId, isProducer && projectId != null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<EditorEngine | null>(null);
  const [project, setProject] = useState<Project>(() => newProject());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [error, setError] = useState('');
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<{ blob: Blob; url: string; name: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState('');

  const total = useMemo(() => totalDuration(project), [project]);
  const supported = editorSupported();

  // The engine lives as long as the page does and follows every project change.
  useEffect(() => {
    if (!canvasRef.current || engineRef.current) return;
    engineRef.current = new EditorEngine(canvasRef.current, {
      onTime: (t) => setTime(t),
      onPlayState: setPlaying,
    });
    return () => { engineRef.current?.destroy(); engineRef.current = null; };
  }, []);
  useEffect(() => { engineRef.current?.setProject(project); }, [project]);

  useEffect(() => {
    if (!project.clips.length) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [project.clips.length]);

  const update = useCallback((patch: Partial<Project> | ((p: Project) => Project)) => {
    setProject((p) => (typeof patch === 'function' ? patch(p) : { ...p, ...patch }));
    setResult((r) => { if (r) URL.revokeObjectURL(r.url); return null; });
  }, []);
  const updateClip = (id: string, patch: Partial<Clip>) => update((p) => ({ ...p, clips: p.clips.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));

  async function addFiles(files: FileList | File[]) {
    setError('');
    setLoadingFiles(true);
    const added: Clip[] = [];
    const problems: string[] = [];
    for (const file of Array.from(files)) {
      try { added.push(await loadClip(file)); } catch (e) { problems.push(e instanceof Error ? e.message : `${file.name} could not be added.`); }
    }
    setLoadingFiles(false);
    if (added.length) {
      update((p) => ({ ...p, clips: [...p.clips, ...added] }));
      setSelectedId(added[0].id);
    }
    if (problems.length) setError(problems.join(' '));
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) void addFiles(e.dataTransfer.files);
  }

  function moveClip(id: string, dir: -1 | 1) {
    update((p) => {
      const i = p.clips.findIndex((c) => c.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= p.clips.length) return p;
      const clips = [...p.clips];
      [clips[i], clips[j]] = [clips[j], clips[i]];
      return { ...p, clips };
    });
  }

  function removeClip(id: string) {
    const clip = project.clips.find((c) => c.id === id);
    update((p) => ({ ...p, clips: p.clips.filter((c) => c.id !== id) }));
    if (clip) URL.revokeObjectURL(clip.url);
    if (selectedId === id) setSelectedId(null);
  }

  async function togglePlay() {
    const engine = engineRef.current;
    if (!engine) return;
    setError('');
    if (engine.isPlaying) engine.pause();
    else await engine.play().catch((e) => setError(e instanceof Error ? e.message : 'Could not play.'));
  }

  async function pickMusicFile(file: File | undefined) {
    if (!file || !engineRef.current) return;
    setError('');
    try {
      const buffer = await engineRef.current.decodeMusicFile(file);
      update((p) => ({ ...p, music: { ...p.music, source: 'file', file: { name: file.name, buffer } } }));
    } catch {
      setError(`${file.name} could not be read as music. MP3, M4A, WAV and OGG usually work.`);
    }
  }

  async function exportVideo() {
    const engine = engineRef.current;
    if (!engine || exporting) return;
    setError('');
    setSent('');
    setExporting(true);
    setProgress(0);
    try {
      const blob = await engine.exportWebM(setProgress);
      const base = (project.title.enabled && project.title.title.trim() ? project.title.title : 'brightside-video').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'brightside-video';
      setResult((r) => { if (r) URL.revokeObjectURL(r.url); return { blob, url: URL.createObjectURL(blob), name: `${base}.webm` }; });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The video could not be exported.');
    } finally {
      setExporting(false);
    }
  }

  const prod = production.data?.production ?? null;
  const canSend = !!prod && isProducer && prod.status === 'assigned' && prod.projectStatus === 'Approved';

  async function sendToTeacher() {
    if (!result || !projectId || !canSend || sending) return;
    setSending(true);
    setError('');
    try {
      const file = new File([result.blob], result.name, { type: 'video/webm' });
      const ticket = await videoProductions.requestUpload(projectId, file);
      const put = await fetch(ticket.uploadUrl, { method: 'PUT', headers: { 'Content-Type': 'video/webm' }, body: file });
      if (!put.ok) throw new Error(`Upload failed (${put.status}). Try again.`);
      const done = await videoProductions.complete(projectId, ticket.objectPath);
      if (!done.success) throw new Error(done.message || 'The video could not be sent.');
      setSent('Sent to your teacher for review.');
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['studio-video-productions'] }),
        qc.invalidateQueries({ queryKey: ['studio-video-production', projectId] }),
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The video could not be sent.');
    } finally {
      setSending(false);
    }
  }

  if (isLoading || !user) return null;

  if (!isProducer && !isEditor) {
    return (
      <StudioLayout>
        <StudioPage title="Video Editor">
          <div className={card}><p className="text-sm text-[#453329]">The Video Editor is for the job group that makes videos (Podcasts & Videos) and for Editors & Designers. Ask your teacher if your group should have it.</p></div>
        </StudioPage>
      </StudioLayout>
    );
  }

  const selected = project.clips.find((c) => c.id === selectedId) ?? null;

  return (
    <StudioLayout>
      <StudioPage
        title="Video Editor"
        subtitle={prod ? `Editing for: ${prod.projectTitle}` : 'Drop in your clips, add a title page and music, and export a finished video.'}
        action={prod ? <Link href={`/studio/video-productions/${projectId}`} className="inline-flex items-center gap-2 rounded-full border border-[#d5cabe] px-4 py-2 text-sm font-medium text-[#453329] hover:bg-[#eee6d8]"><Film className="h-4 w-4" /> Assignment</Link> : undefined}
      >
        {!supported && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            This browser cannot record video. Use Chrome or Edge on a computer or Chromebook.
          </div>
        )}
        {error && <p role="alert" className="mb-4 rounded-md border border-red-300 bg-white p-3 text-sm text-red-700">{error}</p>}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Stage, transport, timeline */}
          <div className="space-y-4 lg:col-span-2">
            <div className="overflow-hidden rounded-xl border border-[#d5cabe] bg-black">
              <canvas ref={canvasRef} className="block aspect-video w-full" aria-label="Video preview" />
            </div>
            <div className="flex items-center gap-3">
              <Button type="button" onClick={togglePlay} disabled={total <= 0 || exporting} className="rounded-full bg-[#c4622d] text-white hover:bg-[#a85226]" aria-label={playing ? 'Pause' : 'Play'}>
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
              <input
                type="range" min={0} max={Math.max(0.1, total)} step={0.05} value={Math.min(time, total)}
                disabled={total <= 0 || exporting}
                onChange={(e) => engineRef.current?.seek(Number(e.target.value))}
                className="flex-1 accent-[#c4622d]" aria-label="Scrub through the video"
              />
              <span className="w-24 text-right font-mono text-sm text-[#453329]">{formatTime(time)} / {formatTime(total)}</span>
            </div>

            <div className={card}>
              <h2 className={h2}><Clapperboard className="h-4 w-4 text-[#688a52]" /> Timeline</h2>
              <ol className="space-y-2">
                {project.title.enabled && <li className="flex items-center gap-3 rounded-lg border border-dashed border-[#d5cabe] bg-white/70 px-3 py-2 text-sm text-[#453329]"><Type className="h-4 w-4 text-[#c4622d]" /> Title page · {project.title.seconds}s</li>}
                {project.clips.map((clip, i) => (
                  <li key={clip.id} className={cn('flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm', selectedId === clip.id ? 'border-[#c4622d] ring-1 ring-[#c4622d]' : 'border-[#d5cabe]')}>
                    <button type="button" onClick={() => setSelectedId(clip.id)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                      <Film className="h-4 w-4 flex-shrink-0 text-[#688a52]" />
                      <span className="truncate text-[#453329]">{clip.name}</span>
                      <span className="ml-auto flex-shrink-0 font-mono text-xs text-[#688a52]">{formatTime(clip.end - clip.start)}</span>
                    </button>
                    <Button type="button" size="icon" variant="ghost" disabled={i === 0} onClick={() => moveClip(clip.id, -1)} aria-label="Move earlier"><ArrowUp className="h-4 w-4" /></Button>
                    <Button type="button" size="icon" variant="ghost" disabled={i === project.clips.length - 1} onClick={() => moveClip(clip.id, 1)} aria-label="Move later"><ArrowDown className="h-4 w-4" /></Button>
                    <Button type="button" size="icon" variant="ghost" onClick={() => removeClip(clip.id)} aria-label="Remove clip"><Trash2 className="h-4 w-4 text-red-700" /></Button>
                  </li>
                ))}
                {project.end.enabled && <li className="flex items-center gap-3 rounded-lg border border-dashed border-[#d5cabe] bg-white/70 px-3 py-2 text-sm text-[#453329]"><Type className="h-4 w-4 text-[#c4622d]" /> End page · {project.end.seconds}s</li>}
              </ol>
              <label
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className={cn('mt-3 flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed p-5 text-center text-sm transition', dragging ? 'border-[#c4622d] bg-[#fff4e6]' : 'border-[#d5cabe] bg-white/60 hover:bg-white')}
              >
                {loadingFiles ? <Loader2 className="h-5 w-5 animate-spin text-[#c4622d]" /> : <Plus className="h-5 w-5 text-[#c4622d]" />}
                <span className="font-medium text-[#453329]">Drag videos here, or click to choose</span>
                <span className="text-xs text-[#688a52]">MP4, WebM or MOV. Clips play in the order above; use the arrows to reorder.</span>
                <input type="file" accept="video/*,.mp4,.webm,.mov,.m4v" multiple className="hidden" onChange={(e) => { if (e.target.files) void addFiles(e.target.files); e.target.value = ''; }} />
              </label>
            </div>

            {selected && (
              <div className={card}>
                <h2 className={h2}><Film className="h-4 w-4 text-[#688a52]" /> Clip: <span className="truncate font-sans font-normal">{selected.name}</span></h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label className="text-sm text-[#453329]">Start at {selected.start.toFixed(1)}s</Label>
                    <input type="range" min={0} max={selected.duration} step={0.1} value={selected.start}
                      onChange={(e) => updateClip(selected.id, { start: Math.min(Number(e.target.value), selected.end - 0.2) })} className="w-full accent-[#c4622d]" />
                  </div>
                  <div>
                    <Label className="text-sm text-[#453329]">End at {selected.end.toFixed(1)}s of {selected.duration.toFixed(1)}s</Label>
                    <input type="range" min={0} max={selected.duration} step={0.1} value={selected.end}
                      onChange={(e) => updateClip(selected.id, { end: Math.max(Number(e.target.value), selected.start + 0.2) })} className="w-full accent-[#c4622d]" />
                  </div>
                </div>
                <div className="mt-3">
                  <Label htmlFor="clip-caption" className="text-sm text-[#453329]">Caption shown on this clip (what is said, or a label)</Label>
                  <Textarea id="clip-caption" rows={2} value={selected.caption} onChange={(e) => updateClip(selected.id, { caption: e.target.value })} className={field} placeholder="Type the words people say, so everyone can follow with the sound off." />
                </div>
                <label className="mt-3 flex items-center gap-2 text-sm text-[#453329]">
                  <input type="checkbox" checked={selected.muted} onChange={(e) => updateClip(selected.id, { muted: e.target.checked })} className="accent-[#c4622d]" />
                  Mute this clip's own sound
                </label>
              </div>
            )}
          </div>

          {/* Settings */}
          <div className="space-y-4">
            <CardSettings icon={<Type className="h-4 w-4 text-[#688a52]" />} title="Title page" value={project.title}
              onChange={(v) => update({ title: { ...project.title, ...v } })} bigLabel="Title" smallLabel="Subtitle (optional)" />
            <CardSettings icon={<Type className="h-4 w-4 text-[#688a52]" />} title="End page" value={{ ...project.end, title: project.end.text, subtitle: project.end.credits }}
              onChange={(v) => update({ end: { ...project.end, ...('title' in v ? { text: v.title } : {}), ...('subtitle' in v ? { credits: v.subtitle } : {}), ...('enabled' in v ? { enabled: v.enabled } : {}), ...('seconds' in v ? { seconds: v.seconds } : {}), ...('style' in v ? { style: v.style } : {}) } })}
              bigLabel="Closing line" smallLabel="Credits, first names only" />

            <div className={card}>
              <h2 className={h2}><Music className="h-4 w-4 text-[#688a52]" /> Music</h2>
              <div className="space-y-2 text-sm text-[#453329]">
                {([['none', 'No music'], ['generated', 'Built-in music'], ['file', 'My own music file']] as const).map(([v, label]) => (
                  <label key={v} className="flex items-center gap-2">
                    <input type="radio" name="music" checked={project.music.source === v} onChange={() => update({ music: { ...project.music, source: v } })} className="accent-[#c4622d]" />
                    {label}
                  </label>
                ))}
                {project.music.source === 'generated' && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {MUSIC_MOODS.map((m) => (
                      <button key={m.id} type="button" onClick={() => update({ music: { ...project.music, mood: m.id as MusicMood } })}
                        className={cn('rounded-lg border px-3 py-2 text-left', project.music.mood === m.id ? 'border-[#c4622d] bg-white ring-1 ring-[#c4622d]' : 'border-[#d5cabe] bg-white/70 hover:bg-white')}>
                        <span className="block font-medium">{m.label}</span>
                        <span className="block text-[11px] text-[#688a52]">{m.blurb}</span>
                      </button>
                    ))}
                  </div>
                )}
                {project.music.source === 'file' && (
                  <div className="pt-1">
                    <Input type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg" onChange={(e) => { void pickMusicFile(e.target.files?.[0]); e.target.value = ''; }} className={cn(field, 'text-xs')} />
                    <p className="mt-1 text-xs text-[#688a52]">{project.music.file ? `Using ${project.music.file.name}` : 'Choose a song you have permission to use.'}</p>
                  </div>
                )}
                {project.music.source !== 'none' && (
                  <>
                    <div className="pt-1">
                      <Label className="text-sm text-[#453329]">Music volume</Label>
                      <input type="range" min={0} max={1} step={0.05} value={project.music.volume} onChange={(e) => update({ music: { ...project.music, volume: Number(e.target.value) } })} className="w-full accent-[#c4622d]" />
                      <p className="text-[11px] text-[#688a52]">Music turns down on its own while a clip has sound.</p>
                    </div>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={project.music.fadeOut} onChange={(e) => update({ music: { ...project.music, fadeOut: e.target.checked } })} className="accent-[#c4622d]" />
                      Fade the music out at the end
                    </label>
                  </>
                )}
                <div className="pt-1">
                  <Label className="flex items-center gap-1 text-sm text-[#453329]"><Volume2 className="h-3.5 w-3.5" /> Clips' own sound</Label>
                  <input type="range" min={0} max={1} step={0.05} value={project.originalVolume} onChange={(e) => update({ originalVolume: Number(e.target.value) })} className="w-full accent-[#c4622d]" />
                </div>
              </div>
            </div>

            <div className={card}>
              <h2 className={h2}><Download className="h-4 w-4 text-[#688a52]" /> Finish</h2>
              <p className="mb-3 text-xs text-[#688a52]">Exporting plays your video once from start to finish and records it, so a one-minute video takes about a minute. Keep this tab open.</p>
              <Button type="button" onClick={exportVideo} disabled={!supported || total <= 0 || exporting || playing} className="w-full gap-2 rounded-full bg-[#688a52] text-white hover:bg-[#577544]">
                {exporting ? <><Loader2 className="h-4 w-4 animate-spin" /> Exporting… {Math.round(progress * 100)}%</> : <><Clapperboard className="h-4 w-4" /> Export video</>}
              </Button>
              {exporting && <div className="mt-2 h-2 overflow-hidden rounded-full bg-white"><div className="h-full bg-[#688a52] transition-all" style={{ width: `${progress * 100}%` }} /></div>}
              {result && (
                <div className="mt-3 space-y-2">
                  <p className="flex items-center gap-1 text-sm text-[#453329]"><Check className="h-4 w-4 text-[#688a52]" /> Ready: {result.name} · {(result.blob.size / 1024 / 1024).toFixed(1)} MB</p>
                  <a href={result.url} download={result.name} className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#d5cabe] bg-white px-4 py-2 text-sm font-medium text-[#453329] hover:bg-[#f5efe5]">
                    <Download className="h-4 w-4" /> Download
                  </a>
                  {canSend && (
                    <Button type="button" onClick={sendToTeacher} disabled={sending} className="w-full gap-2 rounded-full bg-[#c4622d] text-white hover:bg-[#a85226]">
                      {sending ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : <><Send className="h-4 w-4" /> Send to teacher for review</>}
                    </Button>
                  )}
                  {sent && <p className="text-sm font-medium text-[#688a52]">{sent}</p>}
                  {!canSend && isProducer && !projectId && (
                    <p className="text-xs text-[#688a52]">To send a finished video to your teacher, open the editor from the assignment in <Link href="/studio/video-productions" className="underline">Video Productions</Link>.</p>
                  )}
                </div>
              )}
            </div>

            <div className={card}>
              <h2 className={h2}><Upload className="h-4 w-4 text-[#688a52]" /> Before you share</h2>
              <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-[#453329]">
                <li>Everyone on camera said yes on a consent slip. No slip, no face: use the no-faces shots.</li>
                <li>Credits use first names only.</li>
                <li>Captions carry the story with the sound off.</li>
                <li>Only use music you are allowed to use. The built-in music is always fine.</li>
                <li>Your clips stay on this computer until you send the finished video.</li>
              </ul>
            </div>
          </div>
        </div>
      </StudioPage>
    </StudioLayout>
  );
}

function CardSettings({ icon, title, value, onChange, bigLabel, smallLabel }: {
  icon: React.ReactNode; title: string;
  value: { enabled: boolean; title: string; subtitle: string; seconds: number; style: CardStyle };
  onChange: (patch: Partial<{ enabled: boolean; title: string; subtitle: string; seconds: number; style: CardStyle }>) => void;
  bigLabel: string; smallLabel: string;
}) {
  return (
    <div className={card}>
      <h2 className={h2}>{icon} {title}
        <label className="ml-auto flex items-center gap-1 text-xs font-sans font-normal">
          <input type="checkbox" checked={value.enabled} onChange={(e) => onChange({ enabled: e.target.checked })} className="accent-[#c4622d]" /> Show
        </label>
      </h2>
      {value.enabled && (
        <div className="space-y-2">
          <div>
            <Label className="text-sm text-[#453329]">{bigLabel}</Label>
            <Input value={value.title} maxLength={80} onChange={(e) => onChange({ title: e.target.value })} className={field} />
          </div>
          <div>
            <Label className="text-sm text-[#453329]">{smallLabel}</Label>
            <Input value={value.subtitle} maxLength={120} onChange={(e) => onChange({ subtitle: e.target.value })} className={field} />
          </div>
          <div className="flex items-center gap-3">
            <Label className="text-sm text-[#453329]">Seconds</Label>
            <Input type="number" min={1} max={15} value={value.seconds} onChange={(e) => onChange({ seconds: Math.max(1, Math.min(15, Number(e.target.value) || 1)) })} className={cn(field, 'w-20')} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CARD_STYLES.map((s) => (
              <button key={s.id} type="button" onClick={() => onChange({ style: s.id })} title={s.label} aria-label={`${s.label} style`}
                className={cn('h-8 w-12 rounded-md border-2', value.style === s.id ? 'border-[#c4622d]' : 'border-transparent')}
                style={{ background: `linear-gradient(135deg, ${s.from}, ${s.to})` }} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
