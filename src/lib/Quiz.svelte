<script>
  import { createEventDispatcher } from 'svelte';
  import { supabase } from './supabase';

  export let user;
  export let questions = [];
  const dispatch = createEventDispatcher();

  let index = 0;
  let selected = [];
  let answered = false;
  let score = 0;
  let finished = false;
  let saving = false;
  let saveError = '';

  $: question = questions[index];
  $: choices = question
    ? question.segments.filter((segment) => segment.option).map((segment) => segment.option)
    : [];
  $: correctAnswers = question
    ? Array.isArray(question.correct_answer) ? question.correct_answer : [question.correct_answer]
    : [];
  $: isCorrect = selected.length === correctAnswers.length
    && selected.every((option) => correctAnswers.includes(option));

  function toggle(option) {
    if (answered) return;
    if (option === 'D') {
      selected = selected.includes('D') ? [] : ['D'];
    } else {
      selected = selected.includes(option)
        ? selected.filter((item) => item !== option)
        : [...selected.filter((item) => item !== 'D'), option];
    }
  }

  function checkAnswer() {
    if (!selected.length) return;
    answered = true;
    if (isCorrect) score += 1;
  }

  async function next() {
    if (!answered || saving) return;
    if (index < questions.length - 1) {
      index += 1;
      selected = [];
      answered = false;
      return;
    }

    saving = true;
    try {
      const { error } = await supabase.from('scores').insert({
        user_id: user.id,
        score,
        total_questions: questions.length
      });
      if (error) throw error;
    } catch (err) {
      saveError = err.message || 'Le score n’a pas pu être enregistré.';
    } finally {
      saving = false;
      finished = true;
    }
  }
</script>

{#if finished}
  <section class="card result-card">
    <p class="eyebrow">Session terminée</p>
    <h1>{score} / {questions.length}</h1>
    <p>{Math.round((score / questions.length) * 100)} % de bonnes réponses</p>
    {#if saveError}<p class="error" role="alert">{saveError}</p>{/if}
    <button on:click={() => dispatch('navigate', 'menu')}>Retour au menu</button>
  </section>
{:else if question}
  <section class="card quiz-card">
    <div class="progress">
      <span>Question {index + 1} / {questions.length}</span>
      <div><span style={`width: ${(index + 1) / questions.length * 100}%`}></span></div>
    </div>

    <p class="sentence" aria-label="Phrase à corriger">
      {#each question.segments as segment}
        {#if segment.option}
          <button
            type="button"
            class="word-option"
            class:selected={selected.includes(segment.option)}
            class:correct={answered && correctAnswers.includes(segment.option)}
            class:wrong={answered && selected.includes(segment.option) && !correctAnswers.includes(segment.option)}
            on:click={() => toggle(segment.option)}
          >
            {segment.text}<small>{segment.option}</small>
          </button>
        {:else}
          {segment.text}
        {/if}
      {/each}
    </p>

    <p class="choice-hint">Cochez toutes les fautes présentes, ou D s'il n'y en a aucune.</p>
    <div class="choices" role="group" aria-label="Cochez toutes les fautes présentes dans la phrase, ou D s'il n'y en a aucune">
      {#each choices as option}
        <label
          class:selected-choice={selected.includes(option)}
          class:correct-choice={answered && correctAnswers.includes(option)}
          class:wrong-choice={answered && selected.includes(option) && !correctAnswers.includes(option)}
        >
          <input type="checkbox" checked={selected.includes(option)} disabled={answered} on:change={() => toggle(option)} />
          <strong>{option}</strong>
          <span>{question.segments.find((segment) => segment.option === option)?.text}</span>
        </label>
      {/each}
      <label
        class:selected-choice={selected.includes('D')}
        class:correct-choice={answered && correctAnswers.includes('D')}
        class:wrong-choice={answered && selected.includes('D') && !correctAnswers.includes('D')}
      >
        <input type="checkbox" checked={selected.includes('D')} disabled={answered} on:change={() => toggle('D')} />
        <strong>D</strong>
        <span>Il n'y a pas de faute</span>
      </label>
    </div>

    {#if answered}
      <div class="feedback" class:success={isCorrect} class:failure={!isCorrect}>
        <strong>{isCorrect ? 'Bonne réponse' : `Mauvaise réponse — bonnes réponses : ${correctAnswers.join(', ')}`}</strong>
        <p>{question.explanation}</p>
      </div>
    {/if}

    {#if !answered}
      <button on:click={checkAnswer} disabled={!selected.length}>Répondre</button>
    {:else}
      <button on:click={next} disabled={saving}>
        {saving ? 'Enregistrement...' : index === questions.length - 1 ? 'Terminer' : 'Question suivante'}
      </button>
    {/if}
  </section>
{:else}
  <section class="card"><p>Aucune question disponible.</p></section>
{/if}
