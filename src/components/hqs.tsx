import { useRef, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { LockBadge } from '@/components/desktop-icons';
import { listHqs, openHq } from '@/lib/hqs.functions';
import type { DesktopSound } from '@/lib/desktop-sounds';

export function Hqs({ onSound }: { onSound: (sound: DesktopSound) => void }) {
  const listFn = useServerFn(listHqs);
  const openFn = useServerFn(openHq);
  const [notice, setNotice] = useState('');
  const refreshRef = useRef<HTMLButtonElement>(null);
  const hqs = useQuery({ queryKey: ['hqs'], queryFn: () => listFn(), retry: false, staleTime: 0 });
  const open = useMutation({
    mutationFn: ({ id }: { id: 'especial-natal'; tab: Window | null }) => openFn({ data: { id } }),
    onSuccess: ({ url }, { tab }) => {
      if (tab) { tab.location.replace(url); onSound('open'); }
      else setNotice('Permita abrir novas abas para ler a HQ.');
    },
    onError: (error, { tab }) => { tab?.close(); onSound('locked'); setNotice(error instanceof Error ? error.message : 'Não foi possível abrir a HQ.'); },
  });
  return <div className="hqs-body">
    <div className="explorer-menu" aria-hidden="true"><span>Arquivo</span><span>Exibir</span><span>Ajuda</span></div>
    <div className="hqs-toolbar"><span>{'C:\\HQS\\'}</span><Button ref={refreshRef} autoFocus variant="retro" onClick={() => { setNotice(''); void hqs.refetch(); }}>Atualizar</Button></div>
    <div className="hqs-grid" aria-label="Quadrinhos">
      {hqs.isPending && <p role="status">Carregando HQs…</p>}
      {hqs.isError && <div role="alert"><p>Não foi possível carregar as HQs.</p><Button variant="retro" onClick={() => void hqs.refetch()}>Tentar novamente</Button></div>}
      {hqs.data?.map(hq => <div className="hq-entry" key={hq.id}>
        <Button variant="retro" className="hq-card" aria-label={hq.name} disabled={open.isPending} onClick={() => {
          setNotice('');
          if (!hq.released) { onSound('locked'); setNotice(`${hq.name} será liberada em 25/12/2026, à meia-noite de Brasília.`); void hqs.refetch(); return; }
          const tab = window.open('about:blank', '_blank');
          if (tab) tab.opener = null;
          open.mutate({ id: 'especial-natal', tab });
        }}>
          <span className="hq-cover"><img src={hq.cover} width={768} height={1153} fetchPriority="high" alt={`Capa de ${hq.name}: Habbit Verse — Projeto Noel`} />{!hq.released && <LockBadge />}</span>
          <span className="hq-name">{hq.name}</span>
        </Button>
        <p className="hq-release">{hq.released ? 'Disponível para leitura' : 'Liberação: 25/12/2026'}</p>
      </div>)}
    </div>
    {notice && <p role="status" className="hqs-notice">{notice}</p>}
    <div className="hqs-status">{hqs.data?.length ?? 0} HQ(s){open.isPending && ' · Abrindo PDF…'}</div>
  </div>;
}