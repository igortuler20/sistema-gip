# Espelho do banco do Sistema GIP

Copia o banco do sistema (Firestore) para um SQLite na VPS, em tempo real e só lendo o Firebase.

- **Em tempo real:** na primeira vez copia tudo; depois só o que muda, em segundos.
- **Nada se perde:** documento apagado no Firebase fica marcado como `removido`, com os dados guardados.
  Cada alteração guarda a versão anterior (tabela `versoes`, por 180 dias).
- **Backup diário** às 4h (horário de Brasília) em `dados/backups/espelho-AAAA-MM-DD.jsonl.gz`, últimos 30 dias.
- **Gasta pouca cota:** a cópia inicial lê cada documento uma vez; depois só contam as mudanças.
- Fica de fora a ponte de conexão da sala de aula (`conexoes`), que é temporária.

## Instalar (Ubuntu/Debian, como root)

1. Coloque a chave só de leitura em `/opt/espelho-gip/chave.json` (crie a pasta antes: `mkdir -p /opt/espelho-gip`).
2. Rode:
   ```
   curl -fsSL https://raw.githubusercontent.com/igortuler20/sistema-gip/main/espelho/instalar.sh | bash
   ```
Rodar de novo atualiza o programa e mantém dados e chave.

## Usar

```
journalctl -u espelho-gip -f                       # acompanhar
cd /opt/espelho-gip
sudo -u espelho node --no-warnings consultar.mjs                 # resumo por coleção
sudo -u espelho node --no-warnings consultar.mjs id 663          # tudo sobre um ID
sudo -u espelho node --no-warnings consultar.mjs colecao blacklist
sudo -u espelho node --no-warnings consultar.mjs doc recrutamentos/ABC
sudo -u espelho node --no-warnings consultar.mjs buscar "Kleber"
```

O banco é `dados/espelho.sqlite` (tabelas `docs`, `versoes`, `estado`); os dados de cada documento estão em JSON
na coluna `dados`, com datas em ISO 8601. Ex.: `json_extract(dados, '$.candidatoId')`.

## Configuração (variáveis de ambiente, opcionais)

`ESPELHO_BACKUP_HORA` (4) · `ESPELHO_BACKUP_DIAS` (30) · `ESPELHO_VERSOES_DIAS` (180) · `ESPELHO_CHAVE` · `ESPELHO_DADOS`

**A chave nunca vai para o repositório** (ele é público). Se ela vazar, apague-a no Google Cloud
(IAM → Contas de serviço → espelho-vps → Chaves) e gere outra.
