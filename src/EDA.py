import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt
train_df =pd.read_csv("../data/Titanic_train.csv")
test_df =pd.read_csv("../data/Titanic_test.csv")



def eda(df):
    print("Shape of data:", df.shape)
    print("\nData types:\n", df.dtypes)
    print(df.describe())
    print("\nMissing Values:\n", df.isnull().sum())

    plt.figure(figsize=(10, 6))
    sns.heatmap(df.isnull(), yticklabels=False, cbar=False, cmap='viridis')

    plt.title("Visualizing Missing Data", fontsize=14)
    plt.xlabel("Columns", fontsize=12)
    plt.ylabel("Rows", fontsize=12)

    plt.show()

    fig, axes = plt.subplots(1, 2, figsize=(15, 5))

    # Age Distribution

    sns.histplot(df['Age'].dropna(), kde=True, ax=axes[0], color='skyblue')
    axes[0].set_title('Age Distribution')

    # Fare Outliers Detection

    sns.boxplot(x=df['Fare'], ax=axes[1], color='salmon')
    axes[1].set_title('Fare Outliers Detection')
    plt.show()

    # 3. Correlation Heatmap (numeric only)
    plt.figure(figsize=(10, 6))
    sns.heatmap(df.corr(numeric_only=True), annot=True, cmap='coolwarm', fmt='.2f')
    plt.title("Correlation Heatmap")
    plt.show()

    # Categorical Analysis
    fig, axes = plt.subplots(1, 3, figsize=(18, 5))

    sns.countplot(x='Sex', hue='Survived', data=df, ax=axes[0])
    axes[0].set_title('Survival by Sex')

    sns.countplot(x='Pclass', hue='Survived', data=df, ax=axes[1])
    axes[1].set_title('Survival by Pclass')

    sns.countplot(x='Embarked', hue='Survived', data=df, ax=axes[2])
    axes[2].set_title('Survival by Embarked')

    plt.tight_layout()
    plt.show()


    sns.countplot(x='Survived', data=df)
    plt.show()

eda(train_df)