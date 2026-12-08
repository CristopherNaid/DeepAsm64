# DeepAsm 64 :: compilacion con NASM + ld (Linux x86-64)
ASM      = nasm
ASMFLAGS = -f elf64 -g
OBJS     = main.o nucleo.o ieee754.o salida.o sistema.o
BIN      = deepasm64

all: $(BIN) consulta

$(BIN): $(OBJS)
	ld -o $(BIN) $(OBJS)

# Aplicacion "Consulta normativa" (Estatuto Organico y Reglamento de Debates)
consulta: consulta.o salida.o sistema.o
	ld -o consulta consulta.o salida.o sistema.o

%.o: %.asm
	$(ASM) $(ASMFLAGS) $< -o $@

run: $(BIN)
	./$(BIN)

json: $(BIN)
	./$(BIN) json 2500 1000 10000 20

bench: $(BIN)
	./$(BIN) bench 100000

clean:
	rm -f $(OBJS) $(BIN) consulta.o consulta

.PHONY: all run json bench clean
