.text
.globl start
start:
 sub $40,%rsp
 xor %ecx,%ecx
 lea path(%rip),%rdx
 mov $32768,%r8d
 call *module(%rip)
 test %eax,%eax
 jz exit
 lea path(%rip),%rcx
loop:
 dec %eax
 js exit
 cmpw $92,(%rcx,%rax,2)
 jne loop
 movw $0,2(%rcx,%rax,2)
 call *cwd(%rip)
 test %eax,%eax
 jz exit
 lea command(%rip),%rcx
 call *systemcall(%rip)
exit:
 mov %eax,%ecx
 call *exitproc(%rip)
.data
command:
#ifdef INSTALL
 .string "call Install.cmd"
#else
 .string "call Start.cmd"
#endif
.bss
path: .space 65536
.section .idata$2,"aw"
.long ilt-0x400000,0,0,kernel-0x400000,iat-0x400000
.long ilt2-0x400000,0,0,crt-0x400000,iat2-0x400000
.zero 20
.balign 8
ilt: .long n1-0x400000,0,n2-0x400000,0,n3-0x400000,0,0,0
ilt2: .long n4-0x400000,0,0,0
iat:
module: .long n1-0x400000,0
cwd: .long n2-0x400000,0
exitproc: .long n3-0x400000,0,0,0
iat2:
systemcall: .long n4-0x400000,0,0,0
kernel: .string "KERNEL32.dll"
crt: .string "msvcrt.dll"
.balign 2
n1: .short 0
.string "GetModuleFileNameW"
.balign 2
n2: .short 0
.string "SetCurrentDirectoryW"
.balign 2
n3: .short 0
.string "ExitProcess"
.balign 2
n4: .short 0
.string "system"
