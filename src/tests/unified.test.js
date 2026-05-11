import fs from 'fs';
import path from 'path';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

const stripCssComments = (cssText) => cssText.replace(/\/\*[\s\S]*?\*\//g, '');
const SRC_ROOT = path.resolve(__dirname, '..');

function readTextFile(relativePath, transform = (value) => value) {
  try {
    const resolvedPath = path.resolve(SRC_ROOT, relativePath);
    return {
      exists: true,
      content: transform(fs.readFileSync(resolvedPath, 'utf8')),
    };
  } catch (error) {
    return {
      exists: false,
      content: '',
      error,
    };
  }
}

function expectFileContent(relativePath, transform) {
  const file = readTextFile(relativePath, transform);
  expect(file.exists).toBe(true);
  return file.content;
}

function getPhaseMeter(stats, label) {
  return within(stats).getByText(new RegExp(`^${label}$`, 'i')).closest('.phase-meter');
}

describe('react_lifecycle_studio_contract', () => {
  function renderApp() {
    return render(<App />);
  }

  test('renders_the_simple_hero_and_learning_highlights', () => {
    renderApp();

    expect(
      screen.getByRole('heading', {
        name: /learn mounting, updating, and unmounting with one small demo/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/lifecycle learning highlights/i)).toBeInTheDocument();
  });

  test('renders_the_lifecycle_card_by_default', () => {
    renderApp();

    expect(screen.getByLabelText(/lifecycle demo component/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /lifecycle card/i })).toBeInTheDocument();
  });

  test('starts_in_mounting_phase_with_one_mount_count', async () => {
    renderApp();
    const stats = screen.getByLabelText(/phase statistics/i);
    const mountCountCard = getPhaseMeter(stats, 'Mount count');

    expect(await screen.findByText(/^mounting$/i, { selector: '.phase-pill' })).toBeInTheDocument();
    expect(within(mountCountCard).getByText('1', { selector: 'strong' })).toBeInTheDocument();
  });

  test('records_the_initial_mount_event', async () => {
    renderApp();
    const timeline = screen.getByLabelText(/lifecycle event timeline/i);

    expect(await within(timeline).findByText(/lifecycle card mounted with count 1/i)).toBeInTheDocument();
  });

  test('update_count_changes_the_visible_card_value', async () => {
    renderApp();
    const component = screen.getByLabelText(/lifecycle demo component/i);

    await userEvent.click(screen.getByRole('button', { name: /update count/i }));

    expect(within(component).getByText(/^2$/, { selector: 'dd' })).toBeInTheDocument();
  });

  test('update_count_switches_to_updating_phase', async () => {
    renderApp();

    await userEvent.click(screen.getByRole('button', { name: /update count/i }));

    expect(await screen.findByText(/^updating$/i, { selector: '.phase-pill' })).toBeInTheDocument();
  });

  test('update_count_adds_a_new_timeline_entry', async () => {
    renderApp();
    const timeline = screen.getByLabelText(/lifecycle event timeline/i);

    await userEvent.click(screen.getByRole('button', { name: /update count/i }));

    expect(await within(timeline).findByText(/lifecycle card updated to count 2/i)).toBeInTheDocument();
  });

  test('update_count_changes_the_explanation_copy', async () => {
    renderApp();

    await userEvent.click(screen.getByRole('button', { name: /update count/i }));

    expect(screen.getByText(/the same component updated after the count changed/i)).toBeInTheDocument();
  });

  test('latest_render_count_grows_after_an_update', async () => {
    renderApp();
    const stats = screen.getByLabelText(/phase statistics/i);
    const latestRenderCard = getPhaseMeter(stats, 'Latest render');

    await userEvent.click(screen.getByRole('button', { name: /update count/i }));

    await waitFor(() => {
      const latestRenderValue = within(latestRenderCard).getByText(/^[0-9]+$/, { selector: 'strong' });
      expect(Number(latestRenderValue.textContent)).toBeGreaterThanOrEqual(2);
    });
  });

  test('hiding_the_card_unmounts_the_live_demo', async () => {
    renderApp();

    await userEvent.click(screen.getByRole('button', { name: /hide card/i }));

    expect(screen.queryByLabelText(/lifecycle demo component/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/component hidden state/i)).toBeInTheDocument();
  });

  test('unmounting_updates_the_phase_pill_and_timeline', async () => {
    renderApp();
    const timeline = screen.getByLabelText(/lifecycle event timeline/i);

    await userEvent.click(screen.getByRole('button', { name: /hide card/i }));

    expect(await screen.findByText(/^unmounting$/i, { selector: '.phase-pill' })).toBeInTheDocument();
    expect(within(timeline).getByText(/lifecycle card unmounted and cleanup ran/i)).toBeInTheDocument();
  });

  test('showing_the_card_again_remounts_it', async () => {
    renderApp();

    await userEvent.click(screen.getByRole('button', { name: /hide card/i }));
    await userEvent.click(screen.getByRole('button', { name: /show card/i }));

    expect(await screen.findByLabelText(/lifecycle demo component/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /lifecycle card/i })).toBeInTheDocument();
  });

  test('remounting_increments_the_mount_count', async () => {
    renderApp();
    const stats = screen.getByLabelText(/phase statistics/i);
    const mountCountCard = getPhaseMeter(stats, 'Mount count');

    await userEvent.click(screen.getByRole('button', { name: /hide card/i }));
    await userEvent.click(screen.getByRole('button', { name: /show card/i }));

    await waitFor(() => {
      expect(within(mountCountCard).getByText('2', { selector: 'strong' })).toBeInTheDocument();
    });
  });

  test('the_toggle_button_label_changes_with_visibility', async () => {
    renderApp();

    await userEvent.click(screen.getByRole('button', { name: /hide card/i }));

    expect(screen.getByRole('button', { name: /show card/i })).toBeInTheDocument();
  });

  test('reset_demo_restores_the_default_count_and_copy', async () => {
    renderApp();

    await userEvent.click(screen.getByRole('button', { name: /update count/i }));
    await userEvent.click(screen.getByRole('button', { name: /reset demo/i }));

    const component = await screen.findByLabelText(/lifecycle demo component/i);

    expect(within(component).getByText(/^1$/, { selector: 'dd' })).toBeInTheDocument();
    expect(screen.getByText(/the component has mounted and is showing its first state/i)).toBeInTheDocument();
  });

  test('reset_demo_can_bring_back_the_component_after_it_is_hidden', async () => {
    renderApp();

    await userEvent.click(screen.getByRole('button', { name: /hide card/i }));
    await userEvent.click(screen.getByRole('button', { name: /reset demo/i }));

    expect(await screen.findByLabelText(/lifecycle demo component/i)).toBeInTheDocument();
  });

  test('newest_lifecycle_event_is_rendered_first', async () => {
    renderApp();

    await userEvent.click(screen.getByRole('button', { name: /update count/i }));
    await userEvent.click(screen.getByRole('button', { name: /hide card/i }));

    const timeline = screen.getByLabelText(/lifecycle event timeline/i);
    const items = within(timeline).getAllByRole('listitem');

    expect(items[0]).toHaveTextContent(/lifecycle card unmounted and cleanup ran/i);
  });

  test('uses_simplified_css_contracts', () => {
    const indexCss = expectFileContent('index.css', stripCssComments);
    const pageCss = expectFileContent('pages/LifecycleStudioPage.css', stripCssComments);
    const componentCss = expectFileContent('components/LifecyclePlayground.css', stripCssComments);

    expect(indexCss).toContain('--aqua: #70f3e2;');
    expect(indexCss).toContain('*::before');
    expect(pageCss).toContain('width: min(960px, calc(100% - 1.5rem));');
    expect(pageCss).toContain('.lifecycle-page__hero {');
    expect(pageCss).toContain('grid-template-columns: minmax(0, 1fr) minmax(240px, 0.8fr);');
    expect(pageCss).toContain('.lifecycle-page__hero-copy h1 {');
    expect(pageCss).toContain('color: var(--ink);');
    expect(componentCss).toContain('.playground-grid {');
    expect(componentCss).toContain('.studio-card {');
    expect(componentCss).toContain('.control-copy {');
    expect(componentCss).toContain('.control-actions button {');
    expect(componentCss).toContain('.lifecycle-card {');
    expect(componentCss).toContain('.lifecycle-timeline__item--unmounting span');
    expect(componentCss).toContain('.lifecycle-timeline__item p {');
  });

  test('keeps_only_components_and_pages_as_src_folders', () => {
    const srcEntries = fs.readdirSync(SRC_ROOT, { withFileTypes: true });
    const folderNames = srcEntries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();

    expect(folderNames).toEqual(['components', 'pages', 'tests']);
  });

  test('keeps_app_page_and_component_responsibilities_separated', () => {
    const appSource = expectFileContent('App.js');
    const indexSource = expectFileContent('index.js');
    const pageSource = expectFileContent('pages/LifecycleStudioPage.jsx');
    const playgroundSource = expectFileContent('components/LifecyclePlayground.jsx');

    expect(appSource).toContain("import LifecycleStudioPage from './pages/LifecycleStudioPage';");
    expect(indexSource).toContain("import './index.css';");
    expect(pageSource).toContain("import LifecyclePlayground from '../components/LifecyclePlayground';");
    expect(pageSource).toContain("import './LifecycleStudioPage.css';");
    expect(playgroundSource).toContain("import './LifecyclePlayground.css';");
    expect(playgroundSource).toContain('function LifecycleCard');
    expect(playgroundSource).toContain('const recordLifecycleEvent = useCallback');
    expect(playgroundSource).not.toContain('getThemeOption');
  });
});