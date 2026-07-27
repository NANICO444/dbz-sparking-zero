#!/usr/bin/env python3
"""
Dragon Ball Z: Sparking Zero RPG
Um jogo de RPG complexo inspirado no universo de Dragon Ball.
"""

from classes.personagem import Personagem, Guerreiro, Namekuseijin, Androide, Deus
from classes.combate import Combate
from classes.menu import Menu
from classes.utils import limpar_tela, esperar_enter
import json
import os


def main():
    """Função principal do jogo."""
    limpar_tela()
    print("""
    ██████╗ ██████╗ ██████╗ ██╗     ███████╗███████╗███╗   ██╗ ██████╗ ██████╗ ███████╗
    ██╔══██╗██╔══██╗██╔══██╗██║     ██╔════╝██╔════╝████╗  ██║██╔═══██╗██╔══██╗██╔════╝
    ██████╔╝██████╔╝██║  ██║██║     █████╗  ███████╗██╔██╗ ██║██║   ██║██║  ██║█████╗
    ██╔═══╝ ██╔══██╗██║  ██║██║     ██╔══╝  ╚════██║██║╚██╗██║██║   ██║██║  ██║██╔══╝
    ██║     ██║  ██║██████╔╝███████╗███████╗███████║██║ ╚████║╚██████╔╝██████╔╝███████╗
    ╚═╝     ╚═╝  ╚═╝╚═════╝ ╚══════╝╚══════╝╚══════╝╚═╝  ╚═══╝ ╚═════╝ ╚══════╝╚══════╝
    """)
    esperar_enter()

    # Carregar dados salvos (se existirem)
    personagens = []
    arquivo_save = "saves/personagens.json"
    
    if os.path.exists(arquivo_save):
        try:
            with open(arquivo_save, "r", encoding="utf-8") as f:
                dados = json.load(f)
                for dado in dados:
                    classe = dado.get("classe", "Guerreiro")
                    if classe == "Guerreiro":
                        p = Guerreiro(**dado)
                    elif classe == "Namekuseijin":
                        p = Namekuseijin(**dado)
                    elif classe == "Androide":
                        p = Androide(**dado)
                    elif classe == "Deus":
                        p = Deus(**dado)
                    else:
                        p = Personagem(**dado)
                    personagens.append(p)
            print(f"✅ {len(personagens)} personagem(ns) carregado(s)!")
        except Exception as e:
            print(f"⚠️ Erro ao carregar dados: {e}")
    
    # Criar menu principal
    menu = Menu(personagens)
    menu.exibir()


if __name__ == "__main__":
    main()
