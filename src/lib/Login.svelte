<script>
  import { createEventDispatcher } from 'svelte';
  import { supabase } from './supabase';

  const dispatch = createEventDispatcher();
  let email = '';
  let loading = false;
  let error = '';

  async function continueLogin() {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) return;

    loading = true;
    error = '';
    try {
      const { data: existing, error: lookupError } = await supabase
        .from('users')
        .select('id,email')
        .eq('email', normalizedEmail)
        .maybeSingle();
      if (lookupError) throw lookupError;

      let current = existing;
      if (!current) {
        const { data: created, error: insertError } = await supabase
          .from('users')
          .insert({ email: normalizedEmail })
          .select('id,email')
          .single();
        if (insertError) throw insertError;
        current = created;
      }

      localStorage.setItem('orthographe_user', JSON.stringify(current));
      dispatch('navigate', { view: 'menu', user: current });
    } catch (err) {
      error = err.message || 'Connexion impossible.';
    } finally {
      loading = false;
    }
  }
</script>

<section class="card login-card">
  <p class="eyebrow">Entraînement orthographique</p>
  <h1>Bienvenue</h1>
  <form on:submit|preventDefault={continueLogin}>
    <label for="email">Adresse email</label>
    <input id="email" type="email" bind:value={email} required autocomplete="email" />
    {#if error}<p class="error" role="alert">{error}</p>{/if}
    <button type="submit" disabled={loading}>{loading ? 'Connexion...' : 'Continuer'}</button>
  </form>
</section>
