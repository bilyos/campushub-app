<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ArrowLeft, GraduationCap } from 'lucide-vue-next'
import Button from '@/components/ui/Button.vue'
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-background px-4">
    <div class="absolute inset-0 -z-10 grid-bg opacity-40" />
    <div class="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-glow">
      <GraduationCap class="h-7 w-7" />
    </div>
    <p class="font-display text-6xl font-bold text-gradient-primary sm:text-8xl">404</p>
    <h1 class="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">Page introuvable</h1>
    <p class="mt-2 max-w-md text-center text-sm text-muted-foreground">
      La page que vous recherchez n'existe pas ou a été déplacée.
    </p>
    <RouterLink to="/dashboard" class="mt-6">
      <Button variant="premium">
        <ArrowLeft class="h-4 w-4" />
        Retour au tableau de bord
      </Button>
    </RouterLink>
  </div>
</template>
