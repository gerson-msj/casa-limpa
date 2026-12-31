def ver_ano_bissesto(ano):
    regra_1 = ano % 4 == 0
    regra_2 = ano % 100 != 0
    regra_3 = ano % 400 == 0

    return (regra_1 and regra_2) or regra_3

def calcular_dias_no_mes(mes, ano):
    if mes == 2:        
        if ver_ano_bissesto(ano):
            dias = 29
        else:
            dias = 28
    else:
        grupo = int(mes/8)
        dias = 30 + ((mes+grupo) % 2)
    return dias

def calcular_tempo_entre_eventos(primeiro_acontecimento, segundo_acontecimento):
    ano_inicial = int(primeiro_acontecimento[0:4])
    mes_inicial = int(primeiro_acontecimento[5:7])
    dia_inicial = int(primeiro_acontecimento[8:10])
    
    ano_final = int(segundo_acontecimento[0:4])
    mes_final = int(segundo_acontecimento[5:7])
    dia_final = int(segundo_acontecimento[8:10])

    dia_soma = dia_final
    mes_soma = mes_final
    ano_soma = ano_final

    while dia_soma < dia_inicial:
        if mes_final - 1 <= 0:
            mes_soma = 12
            ano_soma -= 1
        else:
            mes_soma -= 1
        dias_mes = calcular_dias_no_mes(mes_soma, ano_soma)

        dia_soma += dias_mes

    if mes_soma < mes_inicial:
        ano_soma -= 1
        mes_soma += 12

    dias_entre = dia_soma - dia_inicial
    meses_entre = mes_soma - mes_inicial
    anos_entre = ano_soma - ano_inicial

    return anos_entre, meses_entre, dias_entre

print('Responda no formato AAAA-MM-DD')   

data_primeiro = input('Data do primeiro acontecimento: ')
data_segundo = input('Data do segundo acontecimento: ')

anos, meses, dias = calcular_tempo_entre_eventos(data_primeiro, data_segundo)

print(f'Tempo decorrido: {anos} anos, {meses} meses e {dias} dias')