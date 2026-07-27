#!/usr/bin/env python3
"""
Sistema de combate do RPG Dragon Ball Z.
"""

from .personagem import Personagem
from .utils import limpar_tela, esperar_enter, exibir_texto_devagar, barra_de_vida_atual, barra_de_ki
import time
import random


class Combate:
    """Classe que gerencia o combate entre personagens."""
    
    def __init__(self, personagem1: Personagem, personagem2: Personagem):
        self.personagem1 = personagem1
        self.personagem2 = personagem2
        self.rodada = 1
        self.historico = []
        
    def exibir_status(self):
        """Exibe o status dos personagens durante o combate."""
        limpar_tela()
        print(f"\n=== COMBATE: {self.personagem1.nome} vs {self.personagem2.nome} ===\n")
        print(f"Rodada: {self.rodada}\n")
        
        # Status do Personagem 1
        print(f"🟦 {self.personagem1.nome} ({self.personagem1.raca})")
        print(f"   Vida: {barra_de_vida_atual(self.personagem1.vida, self.personagem1.vida_max)}")
        print(f"   Ki:   {barra_de_ki(self.personagem1.ki, self.personagem1.ki_max)}")
        if self.personagem1.transformado:
            print(f"   ⚡ Transformação: {self.personagem1.transformacao_atual}")
        print()
        
        # Status do Personagem 2
        print(f"🟥 {self.personagem2.nome} ({self.personagem2.raca})")
        print(f"   Vida: {barra_de_vida_atual(self.personagem2.vida, self.personagem2.vida_max)}")
        print(f"   Ki:   {barra_de_ki(self.personagem2.ki, self.personagem2.ki_max)}")
        if self.personagem2.transformado:
            print(f"   ⚡ Transformação: {self.personagem2.transformacao_atual}")
        print()

    def verificar_vencedor(self) -> Personagem:
        """
        Verifica se há um vencedor.
        
        Returns:
            Personagem: O vencedor (ou None se não houver).
        """
        if self.personagem1.vida <= 0:
            return self.personagem2
        elif self.personagem2.vida <= 0:
            return self.personagem1
        return None

    def realizar_ataque(self, atacante: Personagem, defensor: Personagem, tipo_ataque: str = "basico"):
        """
        Realiza um ataque de um personagem contra outro.
        
        Args:
            atacante (Personagem): Personagem que está atacando.
            defensor (Personagem): Personagem que está defendendo.
            tipo_ataque (str): Tipo do ataque ("basico", "tecnica", "especial").
        
        Returns:
            int: Dano causado.
        """
        if tipo_ataque == "basico":
            dano = atacante.atacar()
            print(f"👊 {atacante.nome} usou um ataque básico!")
        elif tipo_ataque == "tecnica":
            # Escolher uma técnica aleatória
            if atacante.tecnicas:
                tecnica = random.choice(atacante.tecnicas)
                dano = atacante.usar_tecnica(tecnica)
            else:
                print(f"⚠️ {atacante.nome} não tem técnicas!")
                dano = atacante.atacar()
        elif tipo_ataque == "especial":
            # Ataque especial (mais forte, mas custa mais Ki)
            if atacante.usar_ki(50):
                dano = int(atacante.poder_luta * 2.5)
                print(f"💥 {atacante.nome} usou um ataque especial!")
            else:
                print(f"⚠️ {atacante.nome} não tem Ki suficiente para o ataque especial!")
                dano = 0
        else:
            dano = atacante.atacar()
        
        if dano > 0:
            dano_real = defensor.receber_dano(dano)
            print(f"💢 {defensor.nome} recebeu {dano_real} de dano!")
            
            # Adicionar ao histórico
            self.historico.append({
                "rodada": self.rodada,
                "atacante": atacante.nome,
                "defensor": defensor.nome,
                "dano": dano_real,
                "tipo": tipo_ataque,
            })
        
        return dano

    def turno(self, atacante: Personagem, defensor: Personagem):
        """
        Realiza um turno de combate.
        
        Args:
            atacante (Personagem): Personagem que está atacando.
            defensor (Personagem): Personagem que está defendendo.
        """
        self.exibir_status()
        
        print(f"\n⚔️  Vez de {atacante.nome} atacar!")
        
        # Opções de ataque
        opcoes = ["Ataque Básico", "Usar Técnica", "Ataque Especial"]
        
        # Adicionar opções especiais com base na raça
        if isinstance(atacante, type(atacante).__bases__[0]):
            pass  # Evitar duplicação
        
        if atacante.raca == "Namekuseijin":
            opcoes.append("Regenerar")
        elif atacante.raca == "Androide":
            opcoes.append("Absorver Energia")
        elif atacante.raca == "Deus":
            opcoes.append("Hakai")
        
        # Adicionar opções de transformação
        if atacante.transformacoes and not atacante.transformado:
            opcoes.append("Transformar")
        elif atacante.transformado:
            opcoes.append("Destransformar")
        
        opcoes.append("Recuperar Ki")
        
        # Exibir opções
        for i, opcao in enumerate(opcoes, 1):
            print(f"{i}. {opcao}")
        
        # Escolha do jogador (ou IA)
        if atacante == self.personagem1:  # Jogador 1 (humano)
            while True:
                try:
                    escolha = int(input("\nEscolha uma ação: "))
                    if 1 <= escolha <= len(opcoes):
                        break
                    else:
                        print("⚠️ Opção inválida!")
                except ValueError:
                    print("⚠️ Digite um número!")
        else:  # Jogador 2 (IA)
            escolha = random.randint(1, len(opcoes))
            print(f"\n{atacante.nome} escolheu: {opcoes[escolha - 1]}")
            time.sleep(1)
        
        # Executar ação
        acao = opcoes[escolha - 1]
        
        if acao == "Ataque Básico":
            self.realizar_ataque(atacante, defensor, "basico")
        elif acao == "Usar Técnica":
            self.realizar_ataque(atacante, defensor, "tecnica")
        elif acao == "Ataque Especial":
            self.realizar_ataque(atacante, defensor, "especial")
        elif acao == "Regenerar":
            if hasattr(atacante, "regenerar"):
                atacante.regenerar()
        elif acao == "Absorver Energia":
            if hasattr(atacante, "absorver_energia"):
                atacante.absorver_energia(defensor)
        elif acao == "Hakai":
            if hasattr(atacante, "hakai"):
                if atacante.hakai(defensor):
                    return  # Fim do combate
        elif acao == "Transformar":
            if atacante.transformacoes and not atacante.transformado:
                transformacao = random.choice(atacante.transformacoes)
                atacante.transformar(transformacao)
        elif acao == "Destransformar":
            if atacante.transformado:
                atacante.destransformar()
        elif acao == "Recuperar Ki":
            atacante.recuperar_ki(20)
            print(f"🔄 {atacante.nome} recuperou 20 de Ki!")
        
        esperar_enter()

    def iniciar(self):
        """Inicia o combate."""
        print(f"\n🔥 COMBATE INICIADO: {self.personagem1.nome} vs {self.personagem2.nome}!")
        esperar_enter()
        
        while True:
            # Turno do Personagem 1
            self.turno(self.personagem1, self.personagem2)
            
            # Verificar vencedor
            vencedor = self.verificar_vencedor()
            if vencedor:
                break
            
            # Turno do Personagem 2
            self.turno(self.personagem2, self.personagem1)
            
            # Verificar vencedor
            vencedor = self.verificar_vencedor()
            if vencedor:
                break
            
            self.rodada += 1
        
        # Exibir resultado
        self.exibir_status()
        print(f"\n🏆 {vencedor.nome} venceu o combate!")
        
        # Adicionar experiência
        xp_ganha = 50
        if vencedor == self.personagem1:
            self.personagem1.adicionar_experiencia(xp_ganha)
            self.personagem2.adicionar_experiencia(xp_ganha // 2)
        else:
            self.personagem2.adicionar_experiencia(xp_ganha)
            self.personagem1.adicionar_experiencia(xp_ganha // 2)
        
        print(f"\n📈 {vencedor.nome} ganhou {xp_ganha} de experiência!")
        print(f"📈 {self.personagem1.nome if vencedor == self.personagem2 else self.personagem2.nome} ganhou {xp_ganha // 2} de experiência!")
        
        esperar_enter()
        return vencedor
