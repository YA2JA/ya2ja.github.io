<script>
  import Login from './lib/Login.svelte';
  import Menu from './lib/Menu.svelte';
  import Quiz from './lib/Quiz.svelte';
  import Stats from './lib/Stats.svelte';

  let view = 'login';
  let user = null;
  let quizQuestions = [];

  try {
    const saved = localStorage.getItem('orthographe_user');
    if (saved) {
      user = JSON.parse(saved);
      if (user?.id && user?.email) view = 'menu';
    }
  } catch {
    localStorage.removeItem('orthographe_user');
  }

  function navigate(event) {
    const next = event.detail;
    if (typeof next === 'object') {
      user = next.user ?? user;
      quizQuestions = next.questions ?? [];
      view = next.view;
    } else {
      view = next;
    }
  }
</script>

<main>
  {#if view === 'login'}
    <Login on:navigate={navigate} />
  {:else if view === 'menu'}
    <Menu {user} on:navigate={navigate} />
  {:else if view === 'quiz'}
    <Quiz {user} questions={quizQuestions} on:navigate={navigate} />
  {:else if view === 'stats'}
    <Stats {user} on:navigate={navigate} />
  {/if}
</main>
