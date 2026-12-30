import { useRef, useState, type SyntheticEvent } from 'react';
import { useVault } from '../../context/VaultContext';
import { Dialog } from '../ui/Dialog';

export function UnlockModal() {
  const { busy, failed, unlock, closeDialog } = useVault();
  const [code, setCode] = useState('');
  const [visible, setVisible] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function onSubmit(event: SyntheticEvent) {
    event.preventDefault();
    if (!(await unlock(code))) input.current?.focus();
  }

  return (
    <Dialog title="Accès recruteur" closeLabel="Fermer l’accès recruteur" onClose={closeDialog} narrow>
      <form onSubmit={(e) => void onSubmit(e)} className="mt-6">
        <label htmlFor="code-recruteur" className="font-bold">Code reçu avec la candidature</label>
        <div className="mt-2 flex gap-2">
          <input ref={input} id="code-recruteur" name="code" type={visible ? 'text' : 'password'} value={code} onChange={(e) => setCode(e.target.value)} required autoComplete="off" autoCapitalize="none" spellCheck={false} aria-invalid={failed} aria-describedby="code-aide code-erreur" className="min-h-11 w-full min-w-0 rounded border border-line bg-deep px-3 font-mono" />
          <button type="button" aria-pressed={visible} onClick={() => setVisible((v) => !v)} className="btn">Afficher</button>
        </div>
        <p id="code-erreur" role="alert" className="mt-2 text-seal">{failed && 'Code non reconnu. Vérifiez qu’il est complet ou demandez-en un nouveau en réponse à ma candidature.'}</p>
        <p id="code-aide" className="mt-3 text-mist">Le déchiffrement se fait dans votre navigateur. Le code n’est pas envoyé.</p>
        <button type="submit" disabled={busy} className="btn btn-main mt-5">{busy ? 'Déchiffrement…' : 'Ouvrir le coffre'}</button>
      </form>
    </Dialog>
  );
}
