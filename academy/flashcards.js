function flashcardContent(c,r){const v=flashcardOverrides[c.id];return {front:v?.[0]||r?.q||c.q,back:v?.[1]||r?.options?.[0]||c.a,adapted:!!v}}
