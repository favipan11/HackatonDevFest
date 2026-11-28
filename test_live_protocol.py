#!/usr/bin/env python3
"""
ABA DEVS - Selective Amnesia & Memory Dashboard
Script de prueba interactivo en consola para jurados y evaluadores.
Demuestra en tiempo real la poda selectiva de tokens y la persistencia de hechos clave.
"""

import sys
import os
import time

# Asegurar que el directorio raíz esté en sys.path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app.memory.working_memory import WorkingMemory
from app.memory.long_term_memory import LongTermMemory
from app.memory.garbage_collector import SelectiveAmnesiaGC
from app.services.llm_service import LLMService

def print_separator(title=""):
    if title:
        print(f"\n{'=' * 20} [ {title} ] {'=' * 20}")
    else:
        print("-" * 65)

def run_live_protocol_demo():
    print("""
=================================================================
    ABA DEVS - SELECTIVE AMNESIA & MEMORY DASHBOARD
       Agent Memory Hackathon - Live Protocol Demo
=================================================================
  * Arquitectura: 3 Niveles (Working Memory, LTM, Selective GC)
  * Objetivo: Maximizar retención de hechos críticos y minimizar tokens
  * Modo: Auto-detecta Gemini API Key o Modo Respaldo (Fallback)
=================================================================
""")

    wm = WorkingMemory(max_turns=5)
    ltm = LongTermMemory()
    gc = SelectiveAmnesiaGC(prune_threshold=0.38)
    llm = LLMService()

    # Conversación de prueba diseñada para evaluar poda de charla irrelevante
    test_turns = [
        {
            "user": "¡Hola! Buenas tardes, ¿cómo estás? Soy Carlos y soy el líder de desarrollo.",
            "description": "Turno 1: Saludo casual y presentación de identidad."
        },
        {
            "user": "Nuestro presupuesto es de $8500 USD y usaremos FastAPI con Gemini.",
            "description": "Turno 2: Definición de presupuesto y requerimiento técnico crítico."
        },
        {
            "user": "Por cierto, qué calor hace hoy aquí en la ciudad, ¿no crees? Ojalá llueva.",
            "description": "Turno 3: Charla trivial / Small talk (Candidato prioritario para Amnesia)."
        },
        {
            "user": "Regla obligatoria del proyecto: no usar servicios con costo por petición no controlados.",
            "description": "Turno 4: Restricción y regla de negocio fundamental."
        },
        {
            "user": "¿Cuál es nuestro presupuesto aprobado y qué tecnologías y reglas tenemos acordadas?",
            "description": "Turno 5: Consulta compleja que requiere hechos de LTM sin la basura acumulada."
        }
    ]

    total_tokens_originales_acumulados = 0
    total_tokens_filtrados_acumulados = 0

    for idx, turn in enumerate(test_turns, 1):
        user_input = turn["user"]
        desc = turn["description"]
        print_separator(f"PASO {idx}/5: {desc}")
        print(f"👤 USUARIO: \"{user_input}\"")

        # 1. Extraer a LTM
        extracted_facts = ltm.extract_and_store_facts(user_input, role="user")
        if extracted_facts:
            print(f"🧠 [LTM] Hechos extraídos y guardados:")
            for f in extracted_facts:
                print(f"   • {f['key'].upper()}: \"{f['value']}\" (Categoría: {f['category']})")

        # 2. Ejecutar Selective Amnesia
        relevant_facts = ltm.get_relevant_facts(user_input)
        gc_result = gc.run_selective_amnesia(
            working_messages=wm.get_messages(),
            long_term_facts=relevant_facts,
            current_query=user_input
        )

        orig_tok = gc_result["tokens_originales"]
        filt_tok = gc_result["tokens_filtrados"]
        saved_tok = gc_result["tokens_ahorrados"]
        saving_pct = gc_result["porcentaje_ahorro"]

        total_tokens_originales_acumulados += orig_tok
        total_tokens_filtrados_acumulados += filt_tok

        # Reporte de poda
        print(f"\n✂️ [SELECTIVE AMNESIA - GARBAGE COLLECTOR]")
        print(f"   • Tokens Originales (Sin poda): {orig_tok}")
        print(f"   • Tokens Optimizados (Con poda): {filt_tok}")
        print(f"   • Tokens Ahorrados:              {saved_tok} ({saving_pct}%)")

        if gc_result["pruned_details"]:
            print(f"   🗑️ Elementos descartados del contexto:")
            for p in gc_result["pruned_details"]:
                print(f"     - [{p['reason']}] Score: {p['score']} -> \"{p['content_snippet']}\"")
        else:
            print(f"   ✨ Todo el contexto actual fue evaluado como relevante.")

        # 3. Respuesta de LLM
        llm_resp = llm.generate_response(
            query=user_input,
            optimized_context=gc_result["optimized_context"],
            long_term_facts=relevant_facts,
            tokens_saved=saved_tok,
            saving_percentage=saving_pct
        )

        print(f"\n🤖 AGENTE ({'MODO FALLBACK' if llm_resp.get('is_fallback') else 'GEMINI 1.5 FLASH'} - Latencia: {llm_resp['latency_ms']}ms):")
        print(f"   \"{llm_resp['response']}\"")

        # 4. Actualizar memoria de trabajo
        wm.add_message("user", user_input)
        wm.add_message("model", llm_resp["response"])

        time.sleep(0.5)

    # Resumen final para el jurado
    print_separator("RESUMEN DE EFICIENCIA PARA EL JURADO")
    total_ahorro = max(0, total_tokens_originales_acumulados - total_tokens_filtrados_acumulados)
    pct_global = round((total_ahorro / total_tokens_originales_acumulados) * 100, 2) if total_tokens_originales_acumulados > 0 else 0.0

    print(f"📊 Tokens Totales que se habrían enviado: {total_tokens_originales_acumulados}")
    print(f"⚡ Tokens Reales enviados con Selective Amnesia: {total_tokens_filtrados_acumulados}")
    print(f"💰 Ahorro Neto Total de Tokens:               {total_ahorro} tokens")
    print(f"🚀 Porcentaje Global de Optimización:         {pct_global}%")
    print(f"📚 Hechos en Memoria a Largo Plazo:           {len(ltm.get_all_facts())} hechos retenidos")
    print("=" * 65)
    print(" Protocolo completado con éxito. Listo para evaluación.")
    print("=" * 65)

if __name__ == "__main__":
    run_live_protocol_demo()
