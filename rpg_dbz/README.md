# 🐉 Dragon Ball Z: Sparking Zero RPG

Um **RPG complexo** inspirado no universo de Dragon Ball, desenvolvido em Python. Este jogo permite criar personagens, lutar, usar técnicas especiais, transformações e muito mais!

---

## 📌 Funcionalidades

### 🎮 **Sistema de Personagens**
- **4 Classes de Personagens:**
  - **Guerreiro** (Saiyajin/Humano): Equilibrado, com técnicas como Kamehameha e transformações em Super Saiyajin.
  - **Namekuseijin**: Alta vida e defesa, com habilidade de regeneração.
  - **Androide**: Alta velocidade e poder de luta, com absorção de energia.
  - **Deus**: Poder absoluto, com técnicas como Hakai (apaga o inimigo da existência).

- **Atributos:**
  - Vida, Ki, Poder de Luta, Defesa, Velocidade.
  - Nível e Experiência (sistema de progressão).

- **Técnicas Especiais:**
  - Cada raça tem suas próprias técnicas (ex: Kamehameha, Hakai, Absorção de Energia).

- **Transformações:**
  - Saiyajins: Super Saiyajin 1, 2, 3.
  - Namekuseijins: Forma Gigante, Fusão.
  - Androides: Modo Super, Ativação Total.
  - Deuses: Forma Divina, Ultra Instinto.

### ⚔️ **Sistema de Combate**
- Combate **turn-based** entre dois personagens.
- Opções de ataque:
  - Ataque Básico.
  - Técnicas Especiais (consomem Ki).
  - Ataques Especiais (mais fortes, consomem mais Ki).
  - Habilidades únicas por raça (ex: Regeneração, Absorção de Energia, Hakai).
- **Transformações** durante o combate.
- **Sistema de experiência:** Ganhe XP ao vencer lutas e suba de nível!

### 💾 **Salvamento**
- Progresso salvo automaticamente em `saves/personagens.json`.
- Personagens são carregados ao iniciar o jogo.

---

## 🚀 Como Jogar

### **Requisitos**
- Python 3.8 ou superior.

### **Instalação**
1. Clone este repositório ou baixe os arquivos:
   ```bash
   git clone https://github.com/NANICO444/dbz-sparking-zero.git
   cd dbz-sparking-zero/rpg_dbz
   ```

2. (Opcional) Crie um ambiente virtual:
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # Linux/Mac
   venv\Scripts\activate     # Windows
   ```

3. Instale as dependências (se houver):
   ```bash
   pip install -r requirements.txt
   ```

4. Execute o jogo:
   ```bash
   python3 main.py
   ```
   Ou use o script:
   ```bash
   ./run_game.sh  # Linux/Mac
   ```

---

## 🎯 Controles do Jogo

### **Menu Principal**
| Opção | Descrição |
|-------|-----------|
| 1 | Criar um novo personagem |
| 2 | Listar todos os personagens |
| 3 | Ver detalhes de um personagem |
| 4 | Iniciar um combate |
| 5 | Salvar o progresso |
| 6 | Sair do jogo |

### **Durante o Combate**
| Opção | Descrição |
|-------|-----------|
| 1 | Ataque Básico |
| 2 | Usar Técnica Especial |
| 3 | Ataque Especial (mais forte) |
| 4+ | Habilidades únicas (depende da raça) |
| ... | Transformar/Destransformar |
| ... | Recuperar Ki |

---

## 📂 Estrutura do Projeto

```
rpg_dbz/
├── main.py              # Ponto de entrada do jogo
├── run_game.sh          # Script para executar o jogo
├── requirements.txt     # Dependências
├── README.md            # Documentação
├── classes/
│   ├── __init__.py      # Exporta todas as classes
│   ├── personagem.py    # Classes de personagens (Guerreiro, Namekuseijin, etc.)
│   ├── combate.py       # Sistema de combate
│   ├── menu.py          # Menu principal do jogo
│   └── utils.py         # Funções utilitárias
└── saves/
    └── personagens.json  # Arquivo de salvamento
```

---

## 🔧 Personalização

### **Adicionar Novas Raças**
1. Crie uma nova classe em `personagem.py` que herde de `Personagem`.
2. Defina os atributos base (vida, ki, poder_luta, etc.).
3. Adicione técnicas e transformações únicas.

Exemplo:
```python
class SaiyajinDeus(Personagem):
    def __init__(self, nome: str, **kwargs):
        super().__init__(
            nome=nome,
            raca="Saiyajin Deus",
            vida=400,
            ki=300,
            poder_luta=300,
            defesa=150,
            velocidade=150,
            tecnicas=["Kamehameha Divino", "Barreira de Deus"],
            transformacoes=["Super Saiyajin Deus", "Ultra Instinto"],
        )
```

### **Adicionar Novas Técnicas**
1. Adicione o nome da técnica à lista `tecnicas` da classe.
2. (Opcional) Sobrescreva o método `usar_tecnica` para implementar efeitos únicos.

---

## 🎨 Próximas Melhorias (Roadmap)

- [ ] **Modo História:** Campanha com missões e inimigos pré-definidos.
- [ ] **Sistema de Itens:** Itens de recuperação, armas e armaduras.
- [ ] **Fusão de Personagens:** Combina dois personagens em um (ex: Goku + Vegeta = Gogeta).
- [ ] **Modo Multiplayer:** Combate online ou local entre jogadores.
- [ ] **Sistema de Missões:** Missões secundárias para ganhar recompensas.
- [ ] **Gráficos:** Interface gráfica com Pygame ou Tkinter.
- [ ] **Som e Efeitos Sonoros:** Adicionar trilha sonora e efeitos de batalha.
- [ ] **Sistema de Clãs:** Crie seu próprio clã e recrutem membros.
- [ ] **Torneios:** Participe de torneios para ganhar prêmios.

---

## 🤝 Contribuição

Se quiser contribuir com o projeto:
1. Faça um **fork** do repositório.
2. Crie uma **branch** para sua feature (`git checkout -b feature/nova-feature`).
3. Faça **commit** das suas mudanças (`git commit -m 'Adiciona nova feature'`).
4. Envie um **Pull Request**.

---

## 📜 Licença

Este projeto é **open-source** e pode ser usado livremente. 
Desenvolvido por **NANICO444** com paixão por Dragon Ball! 🐉

---

## 📬 Contato

- GitHub: [NANICO444](https://github.com/NANICO444)
- Projeto: [dbz-sparking-zero](https://github.com/NANICO444/dbz-sparking-zero)

---

**Divirta-se jogando!** 🎮🔥
