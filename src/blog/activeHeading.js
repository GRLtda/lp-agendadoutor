import { onBeforeUnmount, onMounted, ref, watch } from "vue";

/** Título em leitura, para destacar no sumário. Só roda no navegador. */
export function useActiveHeading(headings) {
  const active = ref("");
  if (import.meta.env.SSR) return active;

  let frame = 0;
  const update = () => {
    frame = 0;
    const limit = window.innerHeight * 0.3;
    let current = "";
    for (const { id } of headings.value) {
      const top = document.getElementById(id)?.getBoundingClientRect().top;
      if (top === undefined) continue;
      if (top > limit) break;
      current = id;
    }
    active.value = current;
  };
  const schedule = () => {
    frame ||= requestAnimationFrame(update);
  };

  onMounted(() => {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    schedule();
  });
  watch(headings, schedule, { flush: "post" });
  onBeforeUnmount(() => {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    cancelAnimationFrame(frame);
  });
  return active;
}
