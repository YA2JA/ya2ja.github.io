<script>
  import { createEventDispatcher, onMount, tick } from 'svelte';
  import Chart from 'chart.js/auto';
  import { supabase } from './supabase';

  export let user;
  const dispatch = createEventDispatcher();
  let canvas;
  let chart;
  let scores = [];
  let loading = true;
  let error = '';

  $: average = scores.length
    ? (scores.reduce((sum, item) => sum + Number(item.percentage || 0), 0) / scores.length).toFixed(1)
    : '0';

  onMount(() => {
    let disposed = false;

    async function loadScores() {
      try {
        const { data, error: requestError } = await supabase
          .from('scores')
          .select('percentage,created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true });
        if (requestError) throw requestError;
        if (disposed) return;

        scores = data || [];
        loading = false;
        await tick();
        if (disposed) return;

        if (scores.length && canvas) {
          chart = new Chart(canvas, {
            type: 'line',
            data: {
              labels: scores.map((item) => new Date(item.created_at).toLocaleString('fr-FR')),
              datasets: [{
                label: 'Score (%)',
                data: scores.map((item) => Number(item.percentage)),
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.12)',
                fill: true,
                tension: 0.25
              }]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              scales: { y: { beginAtZero: true, max: 100 } },
              plugins: { legend: { display: false } }
            }
          });
        }
      } catch (err) {
        if (!disposed) error = err.message || 'Impossible de charger les statistiques.';
      } finally {
        if (!disposed) loading = false;
      }
    }

    loadScores();
    return () => {
      disposed = true;
      chart?.destroy();
    };
  });
</script>

<section class="card stats-card">
  <p class="eyebrow">Mon évolution</p>
  <h1>Statistiques</h1>
  {#if loading}
    <p>Chargement...</p>
  {:else if error}
    <p class="error" role="alert">{error}</p>
  {:else}
    <div class="summary">
      <div><strong>{scores.length}</strong><span>sessions</span></div>
      <div><strong>{average} %</strong><span>moyenne globale</span></div>
    </div>
    {#if scores.length}
      <div class="chart"><canvas bind:this={canvas}></canvas></div>
    {:else}
      <p>Aucune session enregistrée.</p>
    {/if}
  {/if}
  <button class="secondary" on:click={() => dispatch('navigate', 'menu')}>Retour au menu</button>
</section>
