#!/usr/bin/env python3
"""
Funções utilitárias para o RPG Dragon Ball Z.
"""

import os
import time
import sys


def limpar_tela():
    """Limpa a tela do terminal."""
    if os.name == "nt":  # Windows
        os.system("cls")
    else:  # Linux/Mac
        os.system("clear")


def esperar_enter():
    """Aguarda o usuário pressionar Enter."""
    input("\nPressione Enter para continuar... ")


def exibir_texto_devagar(texto, delay=0.05):
    """Exibe um texto lentamente, como se estivesse sendo digitado."""
    for char in texto:
        print(char, end="", flush=True)
        time.sleep(delay)
    print()


def barra_de_vida_atual(vida, vida_max, largura=20):
    """Gera uma barra de vida visual."""
    porcentagem = vida / vida_max
    preenchido = int(largura * porcentagem)
    barra = "█" * preenchido + "░" * (largura - preenchido)
    return f"[{barra}] {vida}/{vida_max}"


def barra_de_ki(ki, ki_max, largura=20):
    """Gera uma barra de Ki visual."""
    porcentagem = ki / ki_max
    preenchido = int(largura * porcentagem)
    barra = "▓" * preenchido + "░" * (largura - preenchido)
    return f"[{barra}] {ki}/{ki_max}"


def escolher_opcao(opcoes, titulo=""):
    """
    Exibe um menu de opções e retorna a escolha do usuário.
    
    Args:
        opcoes (list): Lista de strings com as opções.
        titulo (str): Título do menu.
    
    Returns:
        int: Índice da opção escolhida (0-based).
    """
    while True:
        limpar_tela()
        if titulo:
            print(f"\n=== {titulo} ===\n")
        
        for i, opcao in enumerate(opcoes, 1):
            print(f"{i}. {opcao}")
        
        print("\n0. Voltar")
        
        try:
            escolha = int(input("\nEscolha uma opção: "))
            if 0 <= escolha <= len(opcoes):
                return escolha - 1 if escolha != 0 else -1
            else:
                print("⚠️ Opção inválida! Tente novamente.")
                esperar_enter()
        except ValueError:
            print("⚠️ Digite um número válido!")
            esperar_enter()


def formatar_numero(numero):
    """Formata um número grande para melhor leitura (ex: 1000 -> 1.000)."""
    return f"{numero:,}".replace(",", ".")
