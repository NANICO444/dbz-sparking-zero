#!/usr/bin/env python3
"""
Menu principal do RPG Dragon Ball Z.
"""

from .personagem import Personagem, Guerreiro, Namekuseijin, Androide, Deus
from .combate import Combate
from .utils import limpar_tela, esperar_enter, escolher_opcao
import json
import os


class Menu:
    """Classe que gerencia o menu principal do jogo."""
    
    def __init__(self, personagens: list):
        self.personagens = personagens
        self.arquivo_save = "saves/personagens.json"
        
    def exibir(self):
        """Exibe o menu principal e gerencia as opções."""
        while True:
            limpar_tela()
            print("""
            ██████╗ ██████╗ ██████╗ ██╗     ███████╗███████╗███╗   ██╗
            ██╔══██╗██╔══██╗██╔══██╗██║     ██╔════╝██╔════╝████╗  ██║
            ██████╔╝██████╔╝██║  ██║██║     █████╗  ███████╗██╔██╗ ██║
            ██╔═══╝ ██╔══██╗██║  ██║██║     ██╔══╝  ╚════██║██║╚██╗██║
            ██║     ██║  ██║██████╔╝███████╗███████╗███████║██║ ╚████║
            ╚═╝     ╚═╝  ╚═╝╚═════╝ ╚══════╝╚══════╝╚══════╝╚═╝  ╚═══╝
            """)
            print(f"\n=== MENU PRINCIPAL ===\n")
            print(f"Personagens cadastrados: {len(self.personagens)}")
            
            opcoes = [
                "Criar Personagem",
                "Listar Personagens",
                "Selecionar Personagem",
                "Combate",
                "Salvar Jogo",
                "Sair",
            ]
            
            for i, opcao in enumerate(opcoes, 1):
                print(f"{i}. {opcao}")
            
            try:
                escolha = int(input("\nEscolha uma opção: "))
                if 1 <= escolha <= len(opcoes):
                    self.executar_opcao(escolha)
                elif escolha == 0:
                    break
                else:
                    print("⚠️ Opção inválida!")
                    esperar_enter()
            except ValueError:
                print("⚠️ Digite um número válido!")
                esperar_enter()

    def executar_opcao(self, opcao: int):
        """Executa a opção selecionada no menu."""
        if opcao == 1:
            self.criar_personagem()
        elif opcao == 2:
            self.listar_personagens()
        elif opcao == 3:
            self.selecionar_personagem()
        elif opcao == 4:
            self.iniciar_combate()
        elif opcao == 5:
            self.salvar_jogo()
        elif opcao == 6:
            print("\n👋 Até logo! Obrigado por jogar!")
            exit()

    def criar_personagem(self):
        """Cria um novo personagem."""
        limpar_tela()
        print("\n=== CRIAR PERSONAGEM ===\n")
        
        # Escolher raça
        racas = [
            ("Guerreiro (Saiyajin/Humano)", Guerreiro),
            ("Namekuseijin", Namekuseijin),
            ("Androide", Androide),
            ("Deus", Deus),
        ]
        
        print("Escolha a raça do seu personagem:")
        for i, (nome_raca, _) in enumerate(racas, 1):
            print(f"{i}. {nome_raca}")
        
        while True:
            try:
                escolha_raca = int(input("\nRaça: "))
                if 1 <= escolha_raca <= len(racas):
                    classe_personagem = racas[escolha_raca - 1][1]
                    break
                else:
                    print("⚠️ Opção inválida!")
            except ValueError:
                print("⚠️ Digite um número!")
        
        # Digitar nome
        nome = input("\nNome do personagem: ").strip()
        if not nome:
            nome = f"Guerreiro_{len(self.personagens) + 1}"
        
        # Criar personagem
        personagem = classe_personagem(nome=nome)
        self.personagens.append(personagem)
        
        print(f"\n✅ Personagem '{nome}' criado com sucesso!")
        print(personagem)
        esperar_enter()

    def listar_personagens(self):
        """Lista todos os personagens cadastrados."""
        limpar_tela()
        print("\n=== LISTA DE PERSONAGENS ===\n")
        
        if not self.personagens:
            print("⚠️ Nenhum personagem cadastrado!")
            esperar_enter()
            return
        
        for i, personagem in enumerate(self.personagens, 1):
            print(f"{i}. {personagem.nome} ({personagem.raca}) - Nível {personagem.nivel}")
            print(f"   Vida: {personagem.vida}/{personagem.vida_max}")
            print(f"   Poder de Luta: {personagem.poder_luta}")
            print()
        
        esperar_enter()

    def selecionar_personagem(self):
        """Permite selecionar um personagem para ver detalhes."""
        limpar_tela()
        print("\n=== SELECIONAR PERSONAGEM ===\n")
        
        if not self.personagens:
            print("⚠️ Nenhum personagem cadastrado!")
            esperar_enter()
            return
        
        for i, personagem in enumerate(self.personagens, 1):
            print(f"{i}. {personagem.nome} ({personagem.raca})")
        
        print(f"\n0. Voltar")
        
        try:
            escolha = int(input("\nSelecione um personagem: "))
            if 1 <= escolha <= len(self.personagens):
                personagem = self.personagens[escolha - 1]
                limpar_tela()
                print(personagem)
                esperar_enter()
            elif escolha == 0:
                return
            else:
                print("⚠️ Opção inválida!")
                esperar_enter()
        except ValueError:
            print("⚠️ Digite um número!")
            esperar_enter()

    def iniciar_combate(self):
        """Inicia um combate entre dois personagens."""
        limpar_tela()
        print("\n=== COMBATE ===\n")
        
        if len(self.personagens) < 2:
            print("⚠️ São necessários pelo menos 2 personagens para lutar!")
            esperar_enter()
            return
        
        # Selecionar Personagem 1
        print("Selecione o primeiro lutador:")
        for i, personagem in enumerate(self.personagens, 1):
            print(f"{i}. {personagem.nome} ({personagem.raca})")
        
        try:
            escolha1 = int(input("\nPrimeiro lutador: "))
            if not (1 <= escolha1 <= len(self.personagens)):
                print("⚠️ Opção inválida!")
                esperar_enter()
                return
            personagem1 = self.personagens[escolha1 - 1]
        except ValueError:
            print("⚠️ Digite um número!")
            esperar_enter()
            return
        
        # Selecionar Personagem 2
        print("\nSelecione o segundo lutador:")
        for i, personagem in enumerate(self.personagens, 1):
            if i != escolha1:
                print(f"{i}. {personagem.nome} ({personagem.raca})")
        
        try:
            escolha2 = int(input("\nSegundo lutador: "))
            if not (1 <= escolha2 <= len(self.personagens)) or escolha2 == escolha1:
                print("⚠️ Opção inválida!")
                esperar_enter()
                return
            personagem2 = self.personagens[escolha2 - 1]
        except ValueError:
            print("⚠️ Digite um número!")
            esperar_enter()
            return
        
        # Iniciar combate
        combate = Combate(personagem1, personagem2)
        combate.iniciar()

    def salvar_jogo(self):
        """Salva o progresso do jogo."""
        limpar_tela()
        print("\n=== SALVAR JOGO ===\n")
        
        if not os.path.exists("saves"):
            os.makedirs("saves")
        
        try:
            dados = [p.to_dict() for p in self.personagens]
            with open(self.arquivo_save, "w", encoding="utf-8") as f:
                json.dump(dados, f, indent=4, ensure_ascii=False)
            print(f"✅ Jogo salvo em {self.arquivo_save}!")
        except Exception as e:
            print(f"⚠️ Erro ao salvar: {e}")
        
        esperar_enter()
