'use client'
import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { coursesService } from '@/services/courses.service'
import type { Course, CourseModule, Lesson, Quiz, QuizQuestion } from '@/types/courses'
import { Btn, Champ, Tete, confirmer, message, toast } from './ui'
import { Coche, Repeteur } from './contenu'

const id = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}`
const lignes = (t: string) => t.split('\n')
const net = (l: string[]) => l.map(x => x.trim()).filter(Boolean)
const Texte = ({ l, v, on, requis, aide, large }: { l: string; v: string; on: (v: string) => void; requis?: boolean; aide?: string; large?: boolean }) => <Champ label={l} aide={aide} large={large}><input className="bo-in" required={requis} value={v} onChange={e => on(e.target.value)} /></Champ>
const Long = ({ l, v, on, aide, large, rows = 4 }: { l: string; v: string; on: (v: string) => void; aide?: string; large?: boolean; rows?: number }) => <Champ label={l} aide={aide} large={large}><textarea className="bo-in" rows={rows} value={v} onChange={e => on(e.target.value)} /></Champ>

/** `publie` et `position` viennent de la base : enregistrer ne republie ni ne déplace un cours. */
export default function CourseEditor({ initial, isNew, publie = false, position = 0 }: { initial: Course; isNew: boolean; publie?: boolean; position?: number }) {
  const router = useRouter()
  const [c, setC] = useState<Course>(initial)
  const [visible, setVisible] = useState(publie)
  const [occupe, setOccupe] = useState(false)
  const poser = (x: Partial<Course>) => setC(p => ({ ...p, ...x }))

  async function enregistrer(e: FormEvent) {
    e.preventDefault(); setOccupe(true)
    try {
      if (isNew && await coursesService.getOne(c.slug)) throw new Error('Une formation utilise déjà cette adresse.')
      await coursesService.upsert({ ...c, outcomes: net(c.outcomes), deliverables: net(c.deliverables) }, visible, position)
      toast.success('Formation enregistrée.'); router.push('/cms/formations')
    } catch (x) { toast.error(message(x)) } finally { setOccupe(false) }
  }
  async function supprimer() {
    if (!(await confirmer({ titre: 'Supprimer cette formation ?', texte: `« ${c.title} », ses modules et ses leçons seront effacés définitivement.`, action: 'Supprimer', danger: true }))) return
    try { await coursesService.remove(c.slug); toast.success('Formation supprimée.'); router.push('/cms/formations') } catch (x) { toast.error(message(x)) }
  }
  return (
    <>
      <Tete titre={isNew ? 'Créer une formation' : initial.title} retour={{ href: '/cms/formations', label: 'Formations' }} />
      <form onSubmit={enregistrer} className="bo-form">
        <Texte l="Titre" v={c.title} requis on={title => poser({ title })} />
        <Champ label="Adresse" aide={isNew ? 'Elle ne pourra plus changer ensuite' : 'Elle ne peut plus changer'}><input className="bo-in" required disabled={!isNew} value={c.slug} onChange={e => poser({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} /></Champ>
        <Texte l="Accroche" v={c.tagline} large on={tagline => poser({ tagline })} />
        <Texte l="Niveau" v={c.level} on={level => poser({ level })} />
        <Texte l="Durée" v={c.durationLabel} aide="Par exemple : une heure" on={durationLabel => poser({ durationLabel })} />
        <Texte l="Public visé" v={c.audience} on={audience => poser({ audience })} />
        <Texte l="Image de couverture" v={c.coverImageUrl ?? ''} aide="Adresse de l’image" on={coverImageUrl => poser({ coverImageUrl })} />
        <Long l="Ce que le client saura faire" aide="Un point par ligne" v={c.outcomes.join('\n')} on={v => poser({ outcomes: lignes(v) })} />
        <Long l="Ce qu’il garde après la formation" aide="Un point par ligne" v={c.deliverables.join('\n')} on={v => poser({ deliverables: lignes(v) })} />
        <Repeteur<CourseModule> titre="Modules" ajouter="Ajouter un module" ordre items={c.modules} neuf={() => ({ id: id('m'), title: '', summary: '', lessons: [] })} onChange={modules => poser({ modules })}>{(m, set) => <>
          <Texte l="Titre du module" v={m.title} requis on={title => set({ title })} />
          <Texte l="Résumé" v={m.summary} on={summary => set({ summary })} />
          <Repeteur<Lesson> titre="Leçons" ajouter="Ajouter une leçon" ordre items={m.lessons} neuf={() => ({ id: id('l'), title: '', durationMin: 5, body: '', videoUrl: null })} onChange={lessons => set({ lessons })}>{(l, sl) => <>
            <Texte l="Titre de la leçon" v={l.title} requis on={title => sl({ title })} />
            <Champ label="Durée en minutes"><input className="bo-in" type="number" min={1} value={l.durationMin} onChange={e => sl({ durationMin: Number(e.target.value) })} /></Champ>
            <Long l="Texte" rows={8} v={l.body} on={body => sl({ body })} />
            <Texte l="Image" aide="Adresse, facultatif" v={l.imageUrl ?? ''} on={imageUrl => sl({ imageUrl })} />
            <Texte l="Vidéo" aide="Adresse, facultatif" v={l.videoUrl ?? ''} on={v => sl({ videoUrl: v || null })} /></>}</Repeteur>
          <Questions quiz={m.quiz} onChange={quiz => set({ quiz })} /></>}</Repeteur>
        <Coche checked={visible} onChange={setVisible}>Visible par les clients</Coche>
        <div className="bo-form-pied"><Btn type="submit" disabled={occupe}>{occupe ? 'Enregistrement…' : 'Enregistrer'}</Btn><Btn v="texte" href="/cms/formations">Annuler</Btn>{!isNew && <Btn v="texte" onClick={supprimer}>Supprimer</Btn>}</div>
      </form>
    </>
  )
}

function Questions({ quiz, onChange }: { quiz?: Quiz; onChange: (q?: Quiz) => void }) {
  if (!quiz) return <Btn v="texte" onClick={() => onChange({ id: id('q'), title: 'Vérifiez vos acquis', passScore: 50, questions: [] })}>Ajouter des questions de contrôle</Btn>
  return <>
    <Repeteur<QuizQuestion> titre="Questions de contrôle" ajouter="Ajouter une question" items={quiz.questions} neuf={() => ({ id: id('qq'), question: '', options: ['', ''], correctIndex: 0, explanation: '' })} onChange={questions => onChange({ ...quiz, questions })}>{(q, set) => <>
      <Texte l="Question" v={q.question} requis on={question => set({ question })} />
      <Long l="Réponses proposées" aide="Une par ligne" v={q.options.join('\n')} on={v => set({ options: lignes(v), correctIndex: Math.min(q.correctIndex, lignes(v).length - 1) })} />
      <Champ label="Bonne réponse"><select className="bo-in" value={q.correctIndex} onChange={e => set({ correctIndex: Number(e.target.value) })}>{q.options.map((o, i) => <option key={i} value={i}>{o || `Réponse ${i + 1}`}</option>)}</select></Champ>
      <Texte l="Explication" v={q.explanation} on={explanation => set({ explanation })} /></>}</Repeteur>
    <Btn v="texte" onClick={() => onChange(undefined)}>Retirer toutes les questions</Btn>
  </>
}
