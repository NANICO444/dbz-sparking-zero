#!/usr/bin/env python3
"""
Classes de personagens do RPG Dragon Ball Z.
"""

from .utils import barra_de_vida_atual, barra_de_ki, formatar_numero
import random


class Personagem:
    """Classe base para todos os personagens."""
    
    def __init__(
        self,
        nome: str,
        raca: str,
        vida: int = 100,
        ki: int = 100,
        poder_luta: int = 100,
        defesa: int = 50,
        velocidade: int = 50,
        nivel: int = 1,
        experiencia: int = 0,
        tecnicas: list = None,
        transformacoes: list = None,
    ):
        self.nome = nome
        self.raca = raca
        self.vida = vida
        self.vida_max = vida
        self.ki = ki
        self.ki_max = ki
        self.poder_luta = poder_luta
        self.defesa = defesa
        self.velocidade = velocidade
        self.nivel = nivel
        self.experiencia = experiencia
        self.tecnicas = tecnicas or []
        self.transformacoes = transformacoes or []
        self.transformado = False
        self.transformacao_atual = None
        
    def __str__(self):
        """Retorna uma representação em string do personagem."""
        status = f"""
=== {self.nome} ({self.raca}) ===
Nível: {self.nivel} | XP: {self.experiencia}/{self.nivel * 100}
Vida: {barra_de_vida_atual(self.vida, self.vida_max)}
Ki:   {barra_de_ki(self.ki, self.ki_max)}

Atributos:
- Poder de Luta: {formatar_numero(self.poder_luta)}
- Defesa:       {formatar_numero(self.defesa)}
- Velocidade:   {formatar_numero(self.velocidade)}

Técnicas: {', '.join(self.tecnicas) if self.tecnicas else 'Nenhuma'}
Transformações: {', '.join(self.transformacoes) if self.transformacoes else 'Nenhuma'}
        """
        if self.transformado:
            status += f"\n⚡ Transformação Ativa: {self.transformacao_atual}"
        return status

    def receber_dano(self, dano: int) -> int:
        """
        Recebe dano e reduz a vida do personagem.
        
        Args:
            dano (int): Quantidade de dano a ser recebida.
        
        Returns:
            int: Dano real aplicado (após defesa).
        """
        dano_real = max(1, dano - (self.defesa * 0.1))
        self.vida = max(0, self.vida - dano_real)
        return dano_real

    def usar_ki(self, quantidade: int) -> bool:
        """
        Usa uma quantidade de Ki.
        
        Args:
            quantidade (int): Quantidade de Ki a ser usada.
        
        Returns:
            bool: True se o Ki foi usado, False caso não haja Ki suficiente.
        """
        if self.ki >= quantidade:
            self.ki -= quantidade
            return True
        return False

    def recuperar_ki(self, quantidade: int):
        """Recupera uma quantidade de Ki."""
        self.ki = min(self.ki_max, self.ki + quantidade)

    def recuperar_vida(self, quantidade: int):
        """Recupera uma quantidade de vida."""
        self.vida = min(self.vida_max, self.vida + quantidade)

    def adicionar_experiencia(self, xp: int):
        """
        Adiciona experiência ao personagem e verifica se ele sobe de nível.
        
        Args:
            xp (int): Quantidade de experiência a ser adicionada.
        """
        self.experiencia += xp
        xp_para_proximo_nivel = self.nivel * 100
        
        while self.experiencia >= xp_para_proximo_nivel:
            self.experiencia -= xp_para_proximo_nivel
            self.nivel += 1
            self.poder_luta += 50
            self.vida_max += 20
            self.ki_max += 20
            self.vida = self.vida_max
            self.ki = self.ki_max
            print(f"\n🎉 {self.nome} subiu para o nível {self.nivel}!")

    def atacar(self) -> int:
        """
        Realiza um ataque básico.
        
        Returns:
            int: Dano causado pelo ataque.
        """
        dano = int(self.poder_luta * 0.5)
        return dano

    def usar_tecnica(self, nome_tecnica: str) -> int:
        """
        Usa uma técnica especial.
        
        Args:
            nome_tecnica (str): Nome da técnica a ser usada.
        
        Returns:
            int: Dano causado pela técnica (ou 0 se não tiver Ki suficiente).
        """
        if nome_tecnica not in self.tecnicas:
            print(f"⚠️ {self.nome} não conhece a técnica '{nome_tecnica}'!")
            return 0
        
        # Custo de Ki base para técnicas
        custo_ki = 30
        
        if not self.usar_ki(custo_ki):
            print(f"⚠️ {self.nome} não tem Ki suficiente para usar '{nome_tecnica}'!")
            return 0
        
        # Dano base da técnica
        dano = int(self.poder_luta * 1.5)
        print(f"💥 {self.nome} usou {nome_tecnica}!")
        return dano

    def transformar(self, nome_transformacao: str) -> bool:
        """
        Ativa uma transformação.
        
        Args:
            nome_transformacao (str): Nome da transformação.
        
        Returns:
            bool: True se a transformação foi ativada, False caso contrário.
        """
        if nome_transformacao not in self.transformacoes:
            print(f"⚠️ {self.nome} não pode se transformar em '{nome_transformacao}'!")
            return False
        
        if self.transformado:
            print(f"⚠️ {self.nome} já está transformado em {self.transformacao_atual}!")
            return False
        
        self.transformado = True
        self.transformacao_atual = nome_transformacao
        self.poder_luta *= 2  # Aumenta o poder de luta
        self.defesa *= 1.5   # Aumenta a defesa
        self.velocidade *= 1.5
        print(f"⚡ {self.nome} se transformou em {nome_transformacao}!")
        return True

    def destransformar(self):
        """Desativa a transformação atual."""
        if not self.transformado:
            return
        
        # Guarda o poder de luta original (simplificação)
        poder_original = self.poder_luta // 2
        defesa_original = int(self.defesa / 1.5)
        velocidade_original = int(self.velocidade / 1.5)
        
        self.poder_luta = poder_original
        self.defesa = defesa_original
        self.velocidade = velocidade_original
        self.transformado = False
        self.transformacao_atual = None
        print(f"⚡ {self.nome} voltou ao normal.")

    def to_dict(self) -> dict:
        """Converte o personagem para um dicionário (para salvar em JSON)."""
        return {
            "classe": self.__class__.__name__,
            "nome": self.nome,
            "raca": self.raca,
            "vida": self.vida,
            "vida_max": self.vida_max,
            "ki": self.ki,
            "ki_max": self.ki_max,
            "poder_luta": self.poder_luta,
            "defesa": self.defesa,
            "velocidade": self.velocidade,
            "nivel": self.nivel,
            "experiencia": self.experiencia,
            "tecnicas": self.tecnicas,
            "transformacoes": self.transformacoes,
        }


class Guerreiro(Personagem):
    """Classe para personagens da raça Guerreiro (ex: Saiyajins, Humanos)."""
    
    def __init__(
        self,
        nome: str,
        raca: str = "Saiyajin",
        vida: int = 150,
        ki: int = 120,
        poder_luta: int = 120,
        defesa: int = 60,
        velocidade: int = 70,
        nivel: int = 1,
        experiencia: int = 0,
    ):
        tecnicas = ["Kamehameha", "Soco Energético", "Voador"]
        transformacoes = ["Super Saiyajin", "Super Saiyajin 2", "Super Saiyajin 3"]
        
        super().__init__(
            nome=nome,
            raca=raca,
            vida=vida,
            ki=ki,
            poder_luta=poder_luta,
            defesa=defesa,
            velocidade=velocidade,
            nivel=nivel,
            experiencia=experiencia,
            tecnicas=tecnicas,
            transformacoes=transformacoes,
        )


class Namekuseijin(Personagem):
    """Classe para personagens da raça Namekuseijin."""
    
    def __init__(
        self,
        nome: str,
        raca: str = "Namekuseijin",
        vida: int = 200,
        ki: int = 150,
        poder_luta: int = 100,
        defesa: int = 80,
        velocidade: int = 60,
        nivel: int = 1,
        experiencia: int = 0,
    ):
        tecnicas = ["Onda de Energia", "Regeneração", "Multiplicação"]
        transformacoes = ["Forma Gigante", "Fusão"]
        
        super().__init__(
            nome=nome,
            raca=raca,
            vida=vida,
            ki=ki,
            poder_luta=poder_luta,
            defesa=defesa,
            velocidade=velocidade,
            nivel=nivel,
            experiencia=experiencia,
            tecnicas=tecnicas,
            transformacoes=transformacoes,
        )
    
    def regenerar(self):
        """Regenera 20% da vida (habilidade especial de Namekuseijin)."""
        recuperacao = int(self.vida_max * 0.2)
        self.recuperar_vida(recuperacao)
        print(f"🌿 {self.nome} regenerou {recuperacao} de vida!")


class Androide(Personagem):
    """Classe para personagens Androides."""
    
    def __init__(
        self,
        nome: str,
        raca: str = "Androide",
        vida: int = 300,
        ki: int = 200,
        poder_luta: int = 150,
        defesa: int = 100,
        velocidade: int = 100,
        nivel: int = 1,
        experiencia: int = 0,
    ):
        tecnicas = ["Absorção de Energia", "Rajada de Energia", "Teletransporte"]
        transformacoes = ["Modo Super", "Ativação Total"]
        
        super().__init__(
            nome=nome,
            raca=raca,
            vida=vida,
            ki=ki,
            poder_luta=poder_luta,
            defesa=defesa,
            velocidade=velocidade,
            nivel=nivel,
            experiencia=experiencia,
            tecnicas=tecnicas,
            transformacoes=transformacoes,
        )
    
    def absorver_energia(self, alvo: Personagem) -> int:
        """
        Absorve energia de um alvo (drena Ki e vida).
        
        Args:
            alvo (Personagem): Personagem alvo.
        
        Returns:
            int: Quantidade de Ki absorvida.
        """
        ki_absorvido = min(20, alvo.ki)
        alvo.ki -= ki_absorvido
        self.ki = min(self.ki_max, self.ki + ki_absorvido)
        print(f"🔋 {self.nome} absorveu {ki_absorvido} de Ki de {alvo.nome}!")
        return ki_absorvido


class Deus(Personagem):
    """Classe para personagens Deuses (ex: Beerus, Whis)."""
    
    def __init__(
        self,
        nome: str,
        raca: str = "Deus",
        vida: int = 500,
        ki: int = 500,
        poder_luta: int = 500,
        defesa: int = 200,
        velocidade: int = 200,
        nivel: int = 1,
        experiencia: int = 0,
    ):
        tecnicas = ["Hakai", "Destroi Tudo", "Barreira Divina"]
        transformacoes = ["Forma Divina", "Ultra Instinto"]
        
        super().__init__(
            nome=nome,
            raca=raca,
            vida=vida,
            ki=ki,
            poder_luta=poder_luta,
            defesa=defesa,
            velocidade=velocidade,
            nivel=nivel,
            experiencia=experiencia,
            tecnicas=tecnicas,
            transformacoes=transformacoes,
        )
    
    def hakai(self, alvo: Personagem) -> bool:
        """
        Usa a técnica Hakai (destroi o alvo instantaneamente).
        
        Args:
            alvo (Personagem): Personagem alvo.
        
        Returns:
            bool: True se o Hakai foi bem-sucedido.
        """
        if self.usar_ki(100):
            alvo.vida = 0
            print(f"💀 {self.nome} usou Hakai em {alvo.nome}! {alvo.nome} foi apagado da existência!")
            return True
        else:
            print(f"⚠️ {self.nome} não tem Ki suficiente para usar Hakai!")
            return False
