<script setup lang="ts">
import { GraduationCap } from 'lucide-vue-next'
</script>

<template>
  <div class="relative grid min-h-screen lg:grid-cols-2">
    <!-- Left: Brand panel -->
    <aside class="relative hidden overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-primary-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
      <div class="absolute inset-0 grid-bg opacity-20" />
      <div class="absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl" />
      <div class="absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-emerald-300/10 blur-3xl" />

      <div class="relative flex items-center gap-3 text-white">
        <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
          <GraduationCap class="h-6 w-6" />
        </div>
        <div>
          <p class="font-display text-xl font-bold tracking-tight">CampusHub</p>
          <p class="text-xs text-emerald-100/70">Modern University ERP</p>
        </div>
      </div>

      <div class="relative space-y-6 text-white">
        <h2 class="font-display text-4xl font-bold leading-tight">
          Le futur de la gestion universitaire en Afrique.
        </h2>
        <p class="max-w-md text-lg text-emerald-50/80">
          Une plateforme tout-en-un pour gérer étudiants, notes, paiements et bien plus. Conçue pour les universités modernes.
        </p>
        <div class="flex items-center gap-6 pt-4">
          <div>
            <p class="font-display text-2xl font-bold">50+</p>
            <p class="text-xs text-emerald-100/70">Universités partenaires</p>
          </div>
          <div class="h-10 w-px bg-white/20" />
          <div>
            <p class="font-display text-2xl font-bold">15K+</p>
            <p class="text-xs text-emerald-100/70">Étudiants actifs</p>
          </div>
          <div class="h-10 w-px bg-white/20" />
          <div>
            <p class="font-display text-2xl font-bold">99.9%</p>
            <p class="text-xs text-emerald-100/70">Uptime</p>
          </div>
        </div>
      </div>

      <p class="relative text-xs text-emerald-100/60">© {{ new Date().getFullYear() }} CampusHub. Tous droits réservés.</p>
    </aside>

    <!-- Right: Form area -->
    <main class="relative flex min-h-screen items-center justify-center px-4 py-12 sm:px-8">
      <div class="absolute inset-0 -z-10 grid-bg opacity-40 lg:hidden" />
      <div class="w-full max-w-md animate-fade-in">
        <router-view />
      </div>
    </main>
  </div>
</template>
