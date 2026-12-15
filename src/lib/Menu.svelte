<script>
  import { createEventDispatcher, onMount } from 'svelte';

  export let user;
  const dispatch = createEventDispatcher();
  let topics = [];
  let selectedTopicFile = '';
  let topicsLoading = true;
  let loading = false;
  let error = '';

  $: selectedTopicName = selectedTopicFile.replace(/\.json$/i, '');

  onMount(async () => {
    try {
      const response = await fetch('./themes.json');
      if (!response.ok) throw new Error('Impossible de charger les thématiques.');
      const data = await response.json();
      if (!Array.isArray(data) || data.some((file) =>
        typeof file !== 'string' || !/^[\w-]+\.json$/i.test(file)
      )) {
        throw new Error('Le fichier themes.json doit contenir une liste de noms de fichiers JSON.');
      }
      topics = data;
      selectedTopicFile = topics[0] ?? '';
    } catch (err) {
      error = err.message || 'Impossible de charger les thématiques.';
    } finally {
      topicsLoading = false;
    }
  });

  function logout() {
    localStorage.removeItem('orthographe_user');
    dispatch('navigate', 'login');
  }

  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  async function start(count) {
    if (!selectedTopicFile) return;
    loading = true;
    error = '';
    try {
      const response = await fetch(`./questions/${selectedTopicFile}`);
      if (!response.ok) throw new Error(`Impossible de charger le thème « ${selectedTopicName} ».`);
      const data = await response.json();
      if (!Array.isArray(data) || data.some((question) =>
        !question || !Array.isArray(question.segments) || !Array.isArray(question.correct_answer)
      )) {
        throw new Error(`Le fichier de questions du thème « ${selectedTopicName} » n'a pas le format attendu.`);
      }
      const questions = shuffle(data).slice(0, count);
      if (!questions.length) throw new Error('Ce thème ne contient aucune question.');
      dispatch('navigate', { view: 'quiz', user, questions });
    } catch (err) {
      error = err.message;
    } finally {
      loading = false;
    }
  }
</script>

<section class="card menu-card">
  <header class="menu-header">
    <div>
      <p class="eyebrow">Bonjour</p>
      <h1>{user.email}</h1>
    </div>
    <button class="secondary" on:click={logout}>Déconnexion</button>
  </header>

  <section>
    <h2>S'entraîner</h2>
    {#if topicsLoading}
      <p>Chargement des thèmes...</p>
    {:else if topics.length}
      <label class="topic-picker">
        <span>Thématique</span>
        <select bind:value={selectedTopicFile} disabled={loading}>
          {#each topics as file}
            <option value={file}>{file.replace(/\.json$/i, '')}</option>
          {/each}
        </select>
      </label>
      <div class="button-grid">
        {#each [10, 20, 50] as count}
          <button on:click={() => start(count)} disabled={loading}>{count} questions</button>
        {/each}
      </div>
    {:else}
      <p class="topic-description">
        Aucun thème configuré. Ajoutez les noms de vos fichiers dans <code>public/themes.json</code> et placez les questions dans <code>public/questions/</code>.
      </p>
    {/if}
    {#if error}<p class="error" role="alert">{error}</p>{/if}
  </section>

  <section>
    <h2>Mon évolution</h2>
    <button class="secondary" on:click={() => dispatch('navigate', 'stats')}>Voir mes statistiques</button>
  </section>
</section>
