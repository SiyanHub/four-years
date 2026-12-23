import './style.css';
import { GameApp } from './core/GameApp';
import { createManifest } from './engine/ArtCatalogue';
import { AudioEngine } from './audio/AudioEngine';
import { PrologueGateScene } from './scenes/PrologueGateScene';
import { Year1FreshmanScene } from './scenes/Year1FreshmanScene';
import { Year2SophomoreScene } from './scenes/Year2SophomoreScene';
import { OpportunitySpawner } from './engine/OpportunitySpawner';
import { Year3JuniorScene } from './scenes/Year3JuniorScene';
import { Year4SeniorScene } from './scenes/Year4SeniorScene';
import { FinaleGraduationScene } from './scenes/FinaleGraduationScene';
import { ModalShell } from './ui/ModalShell';
import { FateCodexModal } from './ui/FateCodexModal';
import { TicketModal } from './ui/TicketModal';
import { DevDebugPanel } from './ui/DevDebugPanel';
const game = new GameApp(
  createManifest(),
  [
    PrologueGateScene,
    Year1FreshmanScene,
    Year2SophomoreScene,
    Year3JuniorScene,
    Year4SeniorScene,
    FinaleGraduationScene,
  ],
  new AudioEngine(),
);
const opps = new OpportunitySpawner(game);
game.opps = opps;
const shell = new ModalShell(game),
  album = new FateCodexModal(game, shell);
const ticket = new TicketModal(game, shell);
new DevDebugPanel(game, shell, opps);
game.action = (id) => {
  if (id === 'scroll') ticket.open();
  else if (id === 'album') album.open();
  else if (id === 'restart') game.restart();
  else if (id === 'first') {
    if (game.snapshots.has(1)) game.rewind(1);
    else game.restart();
  }
};
