<script setup lang="ts">
import { ref } from 'vue';

const message = ref<string[]>([]);

const fetchMessage = async () => {
  try {
    const response = await fetch('/api');
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    const data: string[] = await response.json();
    message.value = data;
  } catch (error) {
    console.error('Error fetching message:', error);
  }
};

fetchMessage();
</script>

<template>
  <h1>You did it!</h1>
  <p>
    Visit <a href="https://vuejs.org/" target="_blank" rel="noopener">vuejs.org</a> to read the
    documentation
  </p>
  <div v-if="message.length">
    <h2>Messages:</h2>
    <ul>
      <li v-for="(msg, index) in message" :key="index">{{ msg }}</li>
    </ul>
  </div>
  <div v-else>
    <p>Loading messages...</p>
  </div>
</template>

<style scoped></style>
