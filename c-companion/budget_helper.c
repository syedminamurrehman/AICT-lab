
#include <stdio.h>
#include <stdlib.h>

#define MAX_EXPENSES 100

void printBinary(unsigned int number) {
    int binary[32];
    int i = 0;

    if (number == 0) {
        printf("0");
        return;
    }

    while (number > 0) {
        binary[i++] = number % 2;
        number /= 2;
    }

    while (i > 0) {
        printf("%d", binary[--i]);
    }
}

void printOctal(unsigned int number) {
    int octal[32];
    int i = 0;

    if (number == 0) {
        printf("0");
        return;
    }

    while (number > 0) {
        octal[i++] = number % 8;
        number /= 8;
    }

    while (i > 0) {
        printf("%d", octal[--i]);
    }
}

int main() {
    unsigned int studentID;
    double dailyBudget, totalSpent = 0;
    double expenses[MAX_EXPENSES];
    int count = 0;
    int choice;

    printf("====================================\n");
    printf("       CAMPUS BUDGET HELPER\n");
    printf("====================================\n");

    printf("Enter Student ID: ");
    if (scanf("%u", &studentID) != 1) {
        printf("Invalid student ID.\n");
        return 1;
    }

    printf("Enter Daily Budget (PKR): ");
    if (scanf("%lf", &dailyBudget) != 1 ||
        dailyBudget <= 0) {
        printf("Invalid budget.\n");
        return 1;
    }

    printf("\nChoose Expense Input Method:\n");
    printf("1. Enter individual expenses\n");
    printf("2. Enter total amount spent\n");
    printf("Choice: ");

    if (scanf("%d", &choice) != 1) {
        printf("Invalid choice.\n");
        return 1;
    }

    if (choice == 1) {
        printf("\nEnter number of expenses (1-%d): ",
               MAX_EXPENSES);

        if (scanf("%d", &count) != 1 ||
            count < 1 || count > MAX_EXPENSES) {
            printf("Invalid number of expenses.\n");
            return 1;
        }

        for (int i = 0; i < count; i++) {
            printf("Expense %d (PKR): ", i + 1);

            if (scanf("%lf", &expenses[i]) != 1 ||
                expenses[i] <= 0) {
                printf("Invalid expense amount.\n");
                return 1;
            }

            totalSpent += expenses[i];
        }
    }
    else if (choice == 2) {
        printf("Enter Total Spent (PKR): ");

        if (scanf("%lf", &totalSpent) != 1 ||
            totalSpent < 0) {
            printf("Invalid total amount.\n");
            return 1;
        }
    }
    else {
        printf("Invalid choice.\n");
        return 1;
    }

    double remaining = dailyBudget - totalSpent;

    printf("\n====================================\n");
    printf("          BUDGET SUMMARY\n");
    printf("====================================\n");

    printf("Student ID       : %u\n", studentID);
    printf("Daily Budget     : PKR %.2f\n", dailyBudget);
    printf("Total Spent      : PKR %.2f\n", totalSpent);

    if (remaining >= 0) {
        printf("Remaining        : PKR %.2f\n", remaining);
        printf("Budget Status    : WITHIN BUDGET\n");
    }
    else {
        printf("Exceeded By      : PKR %.2f\n", -remaining);
        printf("Budget Status    : OVER BUDGET\n");
    }

    printf("\n====================================\n");
    printf("       NUMBER SYSTEM CONVERSION\n");
    printf("====================================\n");

    printf("Student ID Binary : ");
    printBinary(studentID);

    printf("\nStudent ID Octal  : ");
    printOctal(studentID);

    printf("\n");

    printf("\nTotal Spent Binary: ");
    printBinary((unsigned int)totalSpent);

    printf("\nTotal Spent Octal : ");
    printOctal((unsigned int)totalSpent);

    printf("\n====================================\n");
    printf("          END OF REPORT\n");
    printf("====================================\n");

    return 0;
}
