'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

const SPORTS = ['Football', 'Tennis', 'Basketball', 'MMA', 'Rugby', 'E-sport', 'Autre'];

export default function RegisterTipsterPage() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ email: '', password: '', username: '', nom: '', sport: 'Football', prix_abonnement: '29.99', description: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();
  const h = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) { setStep(step + 1); return; }
    setError(''); setLoading(true);
    const { data: auth, error: authErr } = await supabase.auth.signUp({ email: form.email, password: form.password, options: { data: { role: 'tipster' } } });
    if (authErr || !auth.user) { setError(authErr?.message || 'Erreur.'); setLoading(false); return; }
    const { error: profErr } = await supabase.from('tipsters').insert({
      id: auth.user.id, username: form.username.toLowerCase().replace(/[^a-z0-9_]/g, ''),
      nom: form.nom, sport: form.sport, prix_abonnement: parseFloat(form.prix_abonnement),
      description: form.description, photo: '', payment_connected: false, onboarding_completed: true,
    });
    if (profErr) { setError(profErr.message); setLoading(false); return; }
    router.push('/dashboard/tipster?onboarding=complete');
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="block text-2xl font-bold tracking-tight text-center mb-8"><span className="text-primary">Tip</span>Hub</Link>
        <div className="flex items-center gap-2 mb-8 px-4">
          {[1,2,3].map(s => (
            <div key={s} className="flex-1 flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= s ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>{s}</div>
              {s < 3 && <div className={`flex-1 h-0.5 ${step > s ? 'bg-primary' : 'bg-border'}`} />}
            </div>
          ))}
        </div>
        <div className="border border-border rounded-xl p-8">
          {error && <div className="bg-destructive/10 text-destructive text-sm rounded-lg p-3 mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            {step === 1 && (<>
              <h2 className="text-xl font-semibold mb-1">Ton profil</h2>
              <p className="text-sm text-muted-foreground mb-4">Les infos de base.</p>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1.5">Nom</label><input name="nom" value={form.nom} onChange={h} required className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
                <div><label className="block text-sm font-medium mb-1.5">Username</label><input name="username" value={form.username} onChange={h} required placeholder="king_tips" className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              </div>
              <div><label className="block text-sm font-medium mb-1.5">Email</label><input name="email" type="email" value={form.email} onChange={h} required className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div><label className="block text-sm font-medium mb-1.5">Mot de passe</label><input name="password" type="password" value={form.password} onChange={h} required minLength={6} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
            </>)}
            {step === 2 && (<>
              <h2 className="text-xl font-semibold mb-1">Ton expertise</h2>
              <p className="text-sm text-muted-foreground mb-4">Sport et tarif.</p>
              <div><label className="block text-sm font-medium mb-1.5">Sport principal</label>
                <select name="sport" value={form.sport} onChange={h} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">{SPORTS.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
              <div><label className="block text-sm font-medium mb-1.5">Prix (€/mois)</label><input name="prix_abonnement" type="number" step="0.01" min="0" value={form.prix_abonnement} onChange={h} required className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div><label className="block text-sm font-medium mb-1.5">Bio</label><textarea name="description" value={form.description} onChange={h} rows={3} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" placeholder="Décris ton expertise..." /></div>
            </>)}
            {step === 3 && (<>
              <h2 className="text-xl font-semibold mb-1">Récap</h2>
              <div className="space-y-3 text-sm">
                {[['Nom', form.nom], ['Username', `@${form.username}`], ['Sport', form.sport], ['Prix', `${form.prix_abonnement}€/mois`]].map(([l, v]) => (
                  <div key={l} className="flex justify-between py-2 border-b border-border"><span className="text-muted-foreground">{l}</span><span className="font-medium">{v}</span></div>
                ))}
              </div>
            </>)}
            <div className="flex gap-3 pt-2">
              {step > 1 && <button type="button" onClick={() => setStep(step - 1)} className="flex-1 border border-border py-2.5 rounded-lg font-medium hover:bg-secondary">Retour</button>}
              <button type="submit" disabled={loading} className="flex-1 bg-primary text-primary-foreground py-2.5 rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50">{step < 3 ? 'Suivant' : loading ? 'Création...' : 'Lancer mon espace'}</button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
