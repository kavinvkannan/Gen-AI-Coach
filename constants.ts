
export const DOCUMENT_TEXT = `
Foundational
Large Language
Models &
Text Generation
Authors: Mohammadamin Barektain,
Anant Nawalgaria, Daniel J. Mankowitz,
Majd Al Merey, Yaniv Leviathan, Massimo Mascaro,
Matan Kalman, Elena Buchatskaya,
Aliaksei Severyn, Irina Sigler, and Antonio Gulli
Google
Foundational Large Language Models & Text Generation
Acknowledgements
Content contributors
Adam Sadvovsky
Yonghui Wu
Andrew Dai
Efi Kokiopolou
Chuck Sugnet
Aleksey Vlasenko
Erwin Huizenga
Aida Nematzadeh
Ira Ktena
Olivia Wiles
Lavi Nigam
Curators and Editors
Antonio Gulli
Anant Nawalgaria
Grace Mollison
Technical Writer
Mark Iverson
Designer
Michael Lanning
February 2025
Table of contents
Introduction
6
Why language models are important
7
Large language models
8
Transformer
9
Input preparation and embedding
11
Multi-head attention
12
Understanding self-attention
12
Multi-head attention: power in diversity
14
Layer normalization and residual connections
15
Feedforward layer
15
Encoder and decoder
16
Mixture of Experts (MoE)
17
Training the transformer
20
Data preparation
21
Training and loss function
21
The evolution of transformers
GPT-1
BERT
23
23
25
GPT-2
25
GPT-3/3.5/4
27
LaMDA
28
Gopher
29
GLaM
31
Chinchilla
31
PaLM
33
PaLM 2
33
Gemini
34
Gemma
37
LLAMA
38
Mixtral
39
OpenAl 01
40
DeepSeek
40
Other open models
41
Comparison
43
Fine-tuning large language models
45
Supervised fine-tuning
46
Reinforcement learning from human feedback
47
Parameter Efficient Fine-Tuning
49
Using large language models
52
Prompt engineering
52
Sampling Techniques and Parameters
53
Task-based Evaluation
Accelerating inference
54
57
Trade offs
58
The Quality vs Latency/Cost Tradeoff
58
The Latency vs Cost Tradeoff
59
Output-approximating methods
60
Quantization
60
Distillation
61
Output-preserving methods
62
Flash Attention
63
Prefix Caching
63
Speculative Decoding
65
Batching and Parallelization
67
Applications
68
Code and mathematics
71
Machine translation
72
Text summarization
73
Question-answering
73
Chatbots
74
Content generation
75
Natural language inference
75
Text classification
76
Text analysis
77
Multimodal applications
78
Summary
80
Endnotes
82
Foundational Large Language Models & Text Generation
We believe that this new crop of
technologies has the potential to
assist, complement, empower,
and inspire people at any time
across almost any field.
Introduction
The advent of Large Language Models (LLMs) represents a seismic shift in the world of
artificial intelligence. Their ability to process, generate, and understand user intent is
fundamentally changing the way we interact with information and technology.
An LLM is an advanced artificial intelligence system that specializes in processing,
understanding, and generating human-like text. These systems are typically implemented as
a deep neural network and are trained on massive amounts of text data. This allows them to
learn the intricate patterns of language, giving them the ability to perform a variety of tasks,
like machine translation, creative text generation, question answering, text summarization,
and many more reasoning and language oriented tasks. This whitepaper dives into the
timeline of the various architectures and approaches building up to the large language
models and the architectures being used at the time of publication. It also discusses fine-
February 2025
6
Foundational Large Language Models & Text Generation
tuning techniques to customize an LLM to a certain domain or task, methods to make the
training more efficient, as well as methods to accelerate inference. These are then followed
by various applications and code examples.
Why language models are important
LLMs achieve an impressive performance boost from the previous state of the art NLP
models across a variety of different and complex tasks which require answering questions
or complex reasoning, making feasible many new applications. These include language
translation, code generation and completion, text generation, text classification, and
question-answering, to name a few. Although foundational LLMs trained in a variety of
tasks on large amounts of data perform very well out of the box and display emergent
behaviors (e.g. the ability to perform tasks they have not been directly trained for) they can
also be adapted to solve specific tasks where performance out of the box is not at the level
desired through a process known as fine-tuning. This requires significantly less data and
computational resources than training an LLM from scratch. LLMs can be further nudged
and guided towards the desired behavior by the discipline of prompt engineering: the art and
science of composing the prompt and the parameters of an LLM to get the desired response.
The big question is: how do these large language models work? The next section explores the
core building blocks of LLMs, focusing on transformer architectures and their evolution from
the original 'Attention is all you need' paper¹ to the latest models such as Gemini, Google's
most capable LLM. We also cover training and fine-tuning techniques, as well as methods to
improve the speed of response generation. The whitepaper concludes with a few examples
of how language models are used in practice.
February 2025
7
Foundational Large Language Models & Text Generation
Large language models
A language model predicts the probability of a sequence of words. Commonly, when given
a prefix of text, a language model assigns probabilities to subsequent words. For example,
given the prefix “The most famous city in the US is...", a language model might predict high
probabilities to the words “New York” and “Los Angeles" and low probabilities to the words
"laptop” or “apple”. You can create a basic language model by storing an n-gram table, while
modern language models are often based on neural models, such as transformers.
Before the invention of transformers¹, recurrent neural networks (RNNSs) were the popular
approach for modeling sequences. In particular, “long short-term memory” (LSTM) and
"gated recurrent unit” (GRU) were common architectures. This area includes language
problems such as machine translation, text classification, text summarization, and question-
answering, among others. RNNs process input and output sequences sequentially. They
generate a sequence of hidden states based on the previous hidden state and the current
input. The sequential nature of RNNs makes them compute-intensive and hard to parallelize
during training (though recent work in state space modeling is attempting to overcome
these challenges).
Transformers, on the other hand, are a type of neural network that can process sequences
of tokens in parallel thanks to the self-attention mechanism.' This means that transformers
can model long-term contexts more effectively and are easier to parallelize than RNNs. This
makes them significantly faster to train, and more powerful compared to RNNs for handling
long-term dependencies in long sequence tasks. However, the cost of self-attention in the
original transformers is quadratic in the context length which limits the size of the context,
while RNNs have a theoretically infinite context length. Although they have infinite context
length, in practice they struggle to utilize it due to vanishing gradient problem. Transformers
have become the most popular approach for sequence modeling and transfer learning
problems in recent years.
February 2025
8
Foundational Large Language Models & Text Generation
Herein, we discuss the first version of the transformer model and then move on to the more
recent advanced models and algorithms.
Transformer
The transformer architecture was developed at Google in 2017 for use in a translation model.¹
It's a sequence-to-sequence model capable of converting sequences from one domain
into sequences in another domain. For example, translating French sentences to English
sentences. The original transformer architecture consists of two parts: an encoder and a
decoder. The encoder converts the input text (e.g., a French sentence) into a representation,
which is then passed to the decoder. The decoder uses this representation to generate the
output text (e.g., an English translation) autoregressively.¹ Notably, the size of the output of
the transformer encoder is linear in the size of its input. Figure 1 shows the design of the
original transformer architecture.
The transformer consists of multiple layers. A layer in a neural network comprises a set of
parameters that perform a specific transformation on the data. In the diagram you can see
an example of some layers which include Multi-Head Attention, Add & Norm, Feed-Forward,
Linear, Softmax etc. The layers can be sub-divided into the input, hidden and output layers.
The input layer (e.g., Input/Output Embedding) is the layer where the raw data enters the
network. Input embeddings are used to represent the input tokens to the model. Output
embeddings are used to represent the output tokens that the model predicts. For example, in
a machine translation model, the input embeddings would represent the words in the source
language, while the output embeddings would represent the words in the target language.
The output layer (e.g., Softmax) is the final layer that produces the output of the network. The
hidden layers (e.g., Multi-Head Attention) are between the input and output layers and are
where the magic happens!
February 2025
9
Foundational Large Language Models & Text Generation
Input preparation and embedding
To prepare language inputs for transformers, we convert an input sequence into tokens
and then into input embeddings. At a high level, an input embedding is a high-dimensional
vector68 that represents the meaning of each token in the sentence. This embedding is
then fed into the transformer for processing. Generating an input embedding involves the
following steps:
1. Normalization (Optional): Standardizes text by removing redundant whitespace,
accents, etc.
2. Tokenization: Breaks the sentence into words or subwords and maps them to integer
token IDs from a vocabulary.
3. Embedding: Converts each token ID to its corresponding high-dimensional vector,
typically using a lookup table. These can be learned during the training process.
4. Positional Encoding: Adds information about the position of each token in the sequence
to help the transformer understand word order.
These steps help to prepare the input for the transformers so that they can better
understand the meaning of the text.
February 2025
11
Foundational Large Language Models & Text Generation
Multi-head attention
After converting input tokens into embedding vectors, you feed these embeddings into
the multi-head attention module (see Figure 1). Self-attention is a crucial mechanism in
transformers; it enables them to focus on specific parts of the input sequence relevant to
the task at hand and to capture long-range dependencies within sequences more effectively
than traditional RNNs.
Understanding self-attention
Consider the following sentence: “The tiger jumped out of a tree to get a drink because it
was thirsty." Self-attention helps to determine relationships between different words and
phrases in sentences. For example, in this sentence, “the tiger” and “it” are the same object,
so we would expect these two words to be strongly connected. Self-attention achieves this
through the following steps (Figure 2):
1. Creating queries, keys, and values: Each input embedding is multiplied by three learned
weight matrices (Wq, Wk, Wv) to generate query (Q), key (K), and value (V) vectors. These
are like specialized representations of each word.
•
•
Query: The query vector helps the model ask, “Which other words in the sequence are
relevant to me?"
Key: The key vector is like a label that helps the model identify how a word might be
relevant to other words in the sequence.
Value: The value vector holds the actual word content information.
2. Calculating scores: Scores are calculated to determine how much each word should
'attend' to other words. This is done by taking the dot product of the query vector of one
word with the key vectors of all the words in the sequence.
February 2025
12
Foundational Large Language Models & Text Generation
3. Normalization: The scores are divided by the square root of the key vector dimension (dk)
for stability, then passed through a softmax function to obtain attention weights. These
weights indicate how strongly each word is connected to the others.
4. Weighted values: Each value vector is multiplied by its corresponding attention weight.
The results are summed up, producing a context-aware representation for each word.
Input
Je
Embedding
X1
X2
Queries
91
92
Keys
K1
K2
Values
V1
V2
suis
Score
91 K1 = 112
91 k2 = 96
Divide by 8 (√)
14
12
Softmax
Softmax
X
Value
V1
Sum
Z1
0.88
V2
Z2
0.12
Figure 2. The process of computing self-attention in the multi-head attention module¹ (P.C:5)
February 2025
13
Foundational Large Language Models & Text Generation
In practice, these computations are performed at the same time, by stacking the query, key
and value vectors for all the tokens into Q, K and V matrices and multiplying them together as
shown in Figure 3.
Q
X
softmax
√dk
KT
V
=
Z
Figure 3. The basic operation of attention,¹ with Q=query, K=Keys and V=Value, Z=Attention, d_k = dimension
of queries and keys (P.C:5)
Multi-head attention: power in diversity
Multi-head attention employs multiple sets of Q, K, V weight matrices. These run in parallel,
each 'head' potentially focusing on different aspects of the input relationships. The outputs
from each head are concatenated and linearly transformed, giving the model a richer
representation of the input sequence.
The use of multi-head attention improves the model's ability to handle complex language
patterns and long-range dependencies. This is crucial for tasks that require a nuanced
understanding of language structure and content, such as machine translation, text
summarization, and question-answering. The mechanism enables the transformer to consider
multiple interpretations and representations of the input, which enhances its performance on
these tasks.
February 2025
14
Foundational Large Language Models & Text Generation
Layer normalization and residual connections
Each layer in a transformer, consisting of a multi-head attention module and a feed-forward
layer, employs layer normalization and residual connections. This corresponds to the Add
and Norm layer in Figure 1, where 'Add' corresponds to the residual connection and ‘Norm'
corresponds to layer normalization. Layer normalization computes the mean and variance
of the activations to normalize the activations in a given layer. This is typically performed to
reduce covariate shift as well as improve gradient flow to yield faster convergence during
training as well as improved overall performance.
Residual connections propagate the inputs to the output of one or more layers. This has the
effect of making the optimization procedure easier to learn and also helps deal with vanishing
and exploding gradients.
The Add and Norm layer is applied to both the multi-head attention module and the feed-
forward layer described in the following section.
Feedforward layer
The output of the multi-head attention module and the subsequent 'Add and Norm' layer is
fed into the feedforward layer of each transformer block. This layer applies a position-wise
transformation to the data, independently for each position in the sequence, which allows the
incorporation of additional non-linearity and complexity into the model's representations. The
feedforward layer typically consists of two linear transformations with a non-linear activation
function, such as ReLU or GELU, in between. This structure adds further representational
power to the model. After processing by the feedforward layer, the data undergoes
another 'Add and Norm' step, which contributes to the stability and effectiveness of deep
transformer models.
February 2025
15
Foundational Large Language Models & Text Generation
Encoder and decoder
The original transformer architecture relies on a combination of encoder and decoder
modules. Each encoder and decoder consists of a series of layers, with each layer
comprising key components: a multi-head self-attention mechanism, a position-wise feed-
forward network, normalization layers, and residual connections.
The encoder's primary function is to process the input sequence into a continuous
representation that holds contextual information for each token. The input sequence is first
normalized, tokenized, and converted into embeddings. Positional encodings are added to
these embeddings to retain sequence order information. Through self-attention mechanisms,
each token in the sequence can dynamically attend to any other token, thus understanding
the contextual relationships within the sequence. The output from the encoder is a series of
embedding vectors Z representing the entire input sequence.
The decoder is tasked with generating an output sequence based on the context provided
by the encoder's output Z. It operates in a token-by-token fashion, beginning with a start-
of-sequence token. The decoder layers employ two types of attention mechanisms: masked
self-attention and encoder-decoder cross-attention. Masked self-attention ensures that
each position can only attend to earlier positions in the output sequence, preserving the
auto-regressive property. This is crucial for preventing the decoder from having access to
future tokens in the output sequence. The encoder-decoder cross-attention mechanism
allows the decoder to focus on relevant parts of the input sequence, utilizing the contextual
embeddings generated by the encoder. This iterative process continues until the decoder
predicts an end-of-sequence token, thereby completing the output sequence generation.
Majority of recent LLMs adopted a decoder-only variant of transformer architecture. This
approach forgoes the traditional encoder-decoder separation, focusing instead on directly
generating the output sequence from the input. The input sequence undergoes a similar
February 2025
16
Foundational Large Language Models & Text Generation
process of embedding and positional encoding before being fed into the decoder. The
decoder then uses masked self-attention to generate predictions for each subsequent
token based on the previously generated tokens. This streamlined approach simplifies the
architecture for specific tasks where encoding and decoding can be effectively merged.
Mixture of Experts (MoE)
A Mixture of Experts (MoE) is a an architecture that combines multiple specialized sub-
models (the "experts”) to improve overall performance, particularly on complex tasks. It's
a form of ensemble learning, but with a key difference: instead of simply aggregating the
predictions of all experts, it learns to route different parts of the input to different experts.
This allows the model to specialize, with each expert becoming proficient in a specific
sub-domain or aspect of the data. Here's a more technical breakdown describing the main
components of an MoE:
•
•
•
Experts: These are the individual sub-models, each designed to handle a specific subset
of the input data or a particular task. They can be any type of model (e.g., neural networks,
decision trees, etc.), but in the context of large language models, they are typically
themselves transformer-based architectures.
Gating Network (Router): This is a crucial component that learns to route the input to
the appropriate expert(s). It takes the input and produces a probability distribution over
the experts. This distribution determines how much each expert should “contribute” to the
final prediction. The gating network is also typically a neural network.
Combination Mechanism: This combines the outputs of the experts, weighted by the
probabilities from the gating network, to produce the final prediction. A common approach
is a weighted average.
February 2025
17
Foundational Large Language Models & Text Generation
In practice, A Mixture of Experts (MoE) architecture combines multiple specialized sub-
models, called “experts,” to tackle complex tasks. Instead of simply averaging all expert
predictions, an MoE uses a “gating network” to intelligently route different parts of the
input to the mostt relevant experts. Both the experts and the gating network receive the
input. Each expert processes the input and generates its output. Simultaneously, the
gating network analyzes the input and produces a probability distribution over the experts,
indicating how much each expert should contribute to the final result. These probabilities
then weight the outputs of the experts, and the weighted combination becomes the final
prediction. This allows different experts to specialize in handling specific types of data or
sub-tasks, improving overall performance and, through "sparse activation,” potentially
reducing computational cost by only activating a subset of experts for any given input.
Output
↑
Weights generated
by Gating Network
Expert 1
Expert 2
Expert 3
...
Expert n
Figure 4. Mixture of experts ensembling70
February 2025
↑
Input
Gating Network
18
Foundational Large Language Models & Text Generation
Large Reasoning Models
Achieving robust reasoning capabilities in Large Models is a complex endeavor that involves
a combination of architectural designs, training methodologies, and prompting strategies.
One crucial aspect is incorporating inductive biases that favor reasoning-conducive patterns.
Transformer architectures, with their self-attention mechanisms, are foundational, allowing
the model to weigh the importance of different parts of the input sequence when generating
an output. However, vanilla Transformers alone are not sufficient for complex reasoning.
Chain-of-Thought prompting explicitly encourages the model to generate intermediate
reasoning steps before arriving at a final answer. By providing examples of step-by-step
reasoning in the prompt, the model learns to decompose complex problems into smaller,
manageable sub-problems. This mimics human reasoning processes and significantly
improves performance on tasks requiring multi-step inference. Tree-of-Thoughts takes this
further, exploring multiple reasoning paths and using a search algorithm to find the most
promising solution. This technique is useful with game trees or combinatorial problems.
Least-to-Most prompting guides the model to solve subproblems, which get progressively
more complex, and the output of one subproblem is used as part of the prompt of the more
complex, subsequent problem.
Fine-tuning on datasets specifically designed for reasoning tasks is also crucial. These
datasets may contain logical puzzles, mathematical problems, or commonsense reasoning
challenges. Instruction tuning, where the model is trained to follow natural language
instructions, further enhances its ability to understand and respond to complex reasoning
prompts. Reinforcement Learning from Human Feedback (RLHF) refines the model's outputs
based on human preferences, improving the quality and coherence of its reasoning. RLHF
helps in reward models that score reasoning ability as well as “helpfulness.”
February 2025
19
Foundational Large Language Models & Text Generation
Knowledge distillation, transferring knowledge from a larger, more capable "teacher" model
to a smaller, more efficient “student” model, can be used to improve the reasoning abilities
of smaller models while maintaining efficiency. This approach allows the student model to
learn the reasoning patterns of the teacher model without requiring the same computational
resources. During inference, techniques like beam search, which explores multiple candidate
outputs simultaneously, can improve the quality of reasoning by considering different
possibilities. Temperature scaling, adjusting the randomness of the model's output, can also
influence the exploration-exploitation trade-off in reasoning. Finally, incorporating external
knowledge sources, such as knowledge graphs or structured databases, can provide the
model with additional information to support its reasoning process. This can be achieved
through techniques like retrieval-augmented generation, where the model retrieves relevant
information from an external source before generating an output. These techniques all
combined, across many domains of reasoning, create the best performing reasoning large
language models.
Training the transformer
When talking about machine learning models, it's important to differentiate between
training and inference. Training typically refers to modifying the parameters of the model,
and involves loss functions and backpropagation. Inference is when model is used only
for the predicted output, without updating the model weights. The model parameters are
fixed during inference. Up until now we learned how transformers generate outputs during
inference. Next, we focus on how to train transformers to perform one or more given tasks.
February 2025
20
Foundational Large Language Models & Text Generation
Data preparation
The first step is data preparation, which involves a few important steps itself. First, clean the
data by applying techniques such as filtering, deduplication, and normalization. The next
step is tokenization where the dataset is converted into tokens using techniques such as
Byte-Pair Encoding8,9 and Unigram tokenization.8, 10 Tokenization generates a vocabulary,
which is a set of unique tokens used by the LLM. This vocabulary serves as the model's
'language' for processing and understanding text. Finally, the data is typically split into a
training dataset for training the model as well as a test dataset which is used to evaluate the
models performance.
Training and loss function
A typical transformer training loop consists of several parts: First, batches of input
sequences are sampled from a training dataset. For each input sequence, there is a
corresponding target sequence. In unsupervised pre-training, the target sequence is
derived from the input sequence itself. The batch of input sequences is then fed into the
transformer. The transformer generates predicted output sequences. The difference
between the predicted and target sequences is measured using a loss function (often cross-
entropy loss)11. Gradients of this loss are calculated, and an optimizer uses them to update
the transformer's parameters. This process is repeated until the transformer converges to a
certain level of performance or until it has been trained on a pre-specified number of tokens.
There are different approaches to formulating the training task for transformers depending
on the architecture used:
Decoder-only models are typically pre-trained on the language modeling task (e.g., see
endnote12, 13). The target sequence for the decoder is simply a shifted version of the input
sequence. Given a training sequence like 'the cat sat on the mat' various input/target
February 2025
21
Foundational Large Language Models & Text Generation
•
•
pairs can be generated for the model. For example the input “the cat sat on" should
predict "the" and subsequently the input "the cat sat on the" should predict target
sequence "mat”.
Encoder-only models (like BERT)14 are often pre-trained by corrupting the input sequence
in some way and having the model try to reconstruct it. One such approach is masked
language modeling (MLM).14 In our example, the input sequence could be “The [MASK] sat
on the mat" and the sequence target would be the original sentence.
Encoder-decoder models (like the original transformer) are trained on sequence-to-
sequence supervised tasks such as translation (input sequence “Le chat est assis sur
le tapis" and target “The cat sat on the mat”), question-answering (where the input
sequence is a question and the target sequence is the corresponding answer), and
summarization (where the input sequence is a full article and the target sequence is its
corresponding summary). These models could also be trained in an unsupervised way by
converting other tasks into sequence-to-sequence format. For example, when training
on Wikipedia data, the input sequence might be the first part of an article, and the target
sequence comprises the remainder of the article.
An additional factor to consider during training is the 'context length'. This refers to the
number of previous tokens the model can 'remember' and use to predict the next token in
the sequence. Longer context lengths allow the model to capture more complex relationships
and dependencies within the text, potentially leading to better performance. However, longer
contexts also require more computational resources and memory, which can slow down
training and inference. Choosing an appropriate context length involves balancing these
trade-offs based on the specific task and available resources.
February 2025
22
Foundational Large Language Models & Text Generation
The evolution of transformers
The next sections provide an overview of the various transformer architectures. These
include encoder-only, encoder-decoder, as well as decoder-only transformers. We start with
GPT-1 and BERT and end with Google's latest family of LLMs called Gemini.
GPT-1
GPT-1 (Generative pre-trained transformer version 1)15 was a decoder-only model developed
by OpenAl in 2018. It was trained on the BooksCorpus dataset (containing approximately
several billion words) and is able to generate text, translate languages, write different kinds
of creative content, and answer questions in an informative way. The main innovations in
GPT-1 were:
•
Combining transformers and unsupervised pre-training: Unsupervised pre-training
is a process of training a language model on a large corpus of unlabeled data. Then,
supervised data is used to fine-tune the model for a specific task, such as translation
or sentiment classification. In prior works, most language models were trained using a
supervised learning objective. This means that the model was trained on a dataset of
labeled data, where each example had a corresponding label. This approach has two main
limitations. First, it requires a large amount of labeled data, which can be expensive and
time-consuming to collect. Second, the model can only generalize to tasks that are similar
to the tasks that it was trained on. Semi-supervised sequence learning was one of the first
works that showed that unsupervised pre-training followed by supervised training was
superior than supervised training alone.
Unsupervised pre-training addresses these limitations by training the model on a large
corpus of unlabeled data. This data can be collected more easily and cheaply than labeled
data. Additionally, the model can generalize to tasks that are different from the tasks that
February 2025
23
Foundational Large Language Models & Text Generation
•
it was trained on. The BooksCorpus dataset is a large (5GB) corpus of unlabeled text that
was used to train the GPT-1 language model. The dataset contains over 7,000 unpublished
books, which provides the model with a large amount of data to learn from. Additionally,
the corpus contains long stretches of contiguous text, which helps the model learn long-
range dependencies. Overall, unsupervised pre-training is a powerful technique that can
be used to train language models that are more accurate and generalizable than models
that are trained using supervised learning alone.
Task-aware input transformations: There are different kinds of tasks such as textual
entailment and question-answering that require a specific structure. For example,
textual entailment requires a premise and a hypothesis; question-answering requires a
context document; a question and possible answers. One of the contributions of GPT-1
is converting these types of tasks which require structured inputs into an input that the
language model can parse, without requiring task-specific architectures on top of the
pre-trained architecture. For textual entailment, the premise p and the hypothesis h are
concatenated with a delimiter token ($) in between - [p, $, h]. For question answering, the
context document c is concatenated with the question q and a possible answer a with a
delimiter token in between the question and answer - [c,q,$,a].
GPT-1 surpassed previous models on several benchmarks, achieving excellent results. While
GPT-1 was a significant breakthrough in natural language processing (NLP), it had some
limitations. For example, the model was prone to generating repetitive text, especially when
given prompts outside the scope of its training data. It also failed to reason over multiple
turns of dialogue and could not track long-term dependencies in text. Additionally, its
cohesion and fluency were limited to shorter text sequences, and longer passages would
lack cohesion. Despite these limitations, GPT-1 demonstrated the power of unsupervised
pre-training, which laid the foundation for larger and more powerful models based on the
transformer architecture.
February 2025
24
Foundational Large Language Models & Text Generation
BERT
BERT14 which stands for Bidirectional Encoder Representations from Transformers,
distinguishes itself from traditional encoder-decoder transformer models by being an
encoder-only architecture. Instead of translating or producing sequences, BERT focuses
on understanding context deeply by training on a masked language model objective. In
this setup, random words in a sentence are replaced with a [MASK] token, and BERT tries
to predict the original word based on the surrounding context. Another innovative aspect
of BERT's training regime is the next sentence prediction loss, where it learns to determine
whether a given sentence logically follows a preceding one. By training on these objectives,
BERT captures intricate context dependencies from both the left and right of a word, and
it can discern the relationship between pairs of sentences. Such capabilities make BERT
especially good at tasks that require natural language understanding, such as question-
answering, sentiment analysis, and natural language inference, among others. Since this is an
encoder-only model, BERT cannot generate text.
GPT-2
GPT-2,12 the successor to GPT-1, was released in 2019 by OpenAl. The main innovation of
GPT-2 was a direct scale-up, with a tenfold increase in both its parameter count and the size
of its training dataset:
Data: GPT-2 was trained on a large (40GB) and diverse dataset called WebText, which
consists of 45 million webpages from Reddit with a Karma rating of at least three. Karma
is a rating metric used on Reddit and a value of three means that all the posts were of a
reasonable level of quality.
February 2025
25
Foundational Large Language Models & Text Generation
•
Parameters: GPT-2 had 1.5 billion parameters, which was an order of magnitude larger
than the previous model. More parameters increase the model's learning capacity. The
authors trained four language models with 117M (the same as GPT-1), 345M, 762M, and 1.5B
(GPT-2) parameters, and found that the model with the most parameters performed better
on every subsequent task.
This scaling up resulted in a model that was able to generate more coherent and realistic text
than GPT-1. Its ability to generate human-like responses made it a valuable tool for various
natural language processing tasks, such as content creation and translation. Specifically,
GPT-2 demonstrated significant improvement in capturing long-range dependencies and
common sense reasoning. While it performed well in some tasks, it did not outperform state-
of-the-art reading comprehension, summarization, and translation. GPT-2's most significant
achievement was its ability to perform zero-shot learning on a variety of tasks. Zero-shot task
transfer is the ability of a model to generalize to a new task without being trained on it, which
requires the model to understand the task based on the given instruction. For example, for
an English to German translation task, the model might be given an English sentence followed
by the word “German” and a prompt (“:”). The model would then be expected to understand
that this is a translation task and generate the German translation of the English sentence.
GPT-2 was able to perform tasks such as machine translation, text summarization, and
reading comprehension without any explicit supervision.
The study discovered that performance on zero-shot tasks increased in a log-linear manner
as the model's capacity increased. GPT-2 showed that training on a larger dataset and having
more parameters improved the model's ability to understand tasks and surpass the state-of-
the-art on many tasks in zero-shot settings.
February 2025
26
Foundational Large Language Models & Text Generation
Fine-tuning large language models
Large language models typically undergo multiple training stages. The first stage, often
referred to as pre-training, is the foundational stage where an LLM is trained on large,
diverse, and unlabelled text datasets where it's tasked to predict the next token given the
previous context. The goal of this stage is to leverage a large, general distribution of data
and to create a model that is good at sampling from this general distribution. After language
model pretraining, the resulting LLM usually demonstrates a reasonable level of language
understanding and language generation skills across a variety of different tasks which
are typically tested through zero-shot or few-shot prompting (augmenting the instruction
with a few examples / demonstrations). Pretraining is the most expensive in terms of time
(from weeks to months depending on the size of the model) and the amount of required
computational resources, (GPU/TPU hours).
After training, the model can be further specialized via fine-tuning, typically called
instruction-tuning or simply supervised fine-tuning (SFT). SFT involves training an LLM on a
set of task-specific demonstration datasets where its performance is also measured across
a set of domain-specific tasks. The following are some examples of behaviors that can be
improved using fine-tuning:
•
Instruction-tuning/instruction following: The LLM is provided as input an instruction to
follow which might include summarizing a piece of text, writing a piece of code, or writing
a poem in a certain style.17
Dialogue-tuning: This is a special case of instruction tuning where the LLM is fine-tuned
on conversational data in the form of questions and responses. This is often called
multi-turn dialogue.39
February 2025
45
Foundational Large Language Models & Text Generation
•
Safety tuning: This is crucial for mitigating risks associated with bias, discrimination, and
toxic outputs. It involves a multi-pronged approach encompassing careful data selection,
human-in-the-loop validation, and incorporating safety guardrails. Techniques like
reinforcement learning with human feedback (RLHF)4º enable the LLM to prioritize safe
and ethical responses.
Fine-tuning is considerably less costly and more data efficient compared to pre-training.
Numerous techniques exist to optimize the costs further which are discussed later in
this whitepaper.
Supervised fine-tuning
As mentioned in the previous section, SFT is the process of improving an LLM's performance
on a specific task or set of tasks by further training it on domain-specific, labeled data. The
dataset is typically significantly smaller than the pre-training datasets, and is usually human-
curated and of high quality.
In this setting, each data point consists of an input (prompt) and a demonstration (target
response). For example, questions (prompt) and answers (target response), translations from
one language (prompt) to another language (target response), a document to summarize
(prompt), and the corresponding summary (target response).
It's important to note that, while fine-tuning can be used to improve the performance on
particular tasks as mentioned above, it can also serve the purpose of helping the LLM
improve its behavior to be safer, less toxic, more conversational, and better at following
instructions.
February 2025
46
Foundational Large Language Models & Text Generation
Reinforcement learning from human feedback
Typically, after performing SFT, a second stage of fine-tuning occurs which is called
reinforcement learning from human feedback (RLHF). This is a very powerful fine-tuning
technique that enables an LLM to better align with human-preferred responses (i.e. making
its responses more helpful, truthful, safer, etc.).
In contrast to SFT, where an LLM is only exposed to positive examples (e.g. high-quality
demonstration data), RLHF makes it possible to also leverage negative outputs thus
penalizing an LLM when it generates responses that exhibit undesired properties. Penalizing
negative output makes it less likely to generate unhelpful or unsafe responses.
To leverage RLHF, a reward model (RM) typically needs to be trained with a procedure similar
to that in Figure 8. An RM is usually initialized with a pretrained transformer model, often also
one that is SFT. Then it is tuned on human preference data which is either single sided (with a
prompt, response and a score) or composed of a prompt and a pair of responses along with
February 2025
47
Foundational Large Language Models & Text Generation
a preference label indicating which of the two responses was preferred. For example, given
two summaries, A and B, of the same article, a human rater selects a preferred summary
(relying on the detailed guidance). We refer to the provided preference labels as human
feedback. Preferences can be in the binary form (e.g. 'good' or 'bad'), on the Likert scale42,
rank order when more than 2 candidates are evaluated, or a more detailed assessment of the
summary quality. The preference signal can also incorporate many dimensions that capture
various aspects that define a high quality response, e.g., as safety, helpfulness, fairness, and
truthfulness.
Figure 8 shows a typical RLHF pipeline where a Reward model is initialized and finetuned on
preference pairs. Once an RM has been trained, it's then used by a Reinforcement Learning
(RL)43 policy gradient algorithm, which further finetunes a previously instruction-tuned LLM to
generate responses that are better aligned with human preferences.
To better scale RLHF, RL from Al Feedback (RLAIF)44 leverages Al feedback instead of human
feedback to generate preference labels. It's also possible to remove the need for training
RLHF by leveraging approaches such as direct preference optimization (DPO).45 Both RLHF
and RLAIF can be used on Google Cloud.
February 2025
48
Foundational Large Language Models & Text Generation
Using large language models
Prompt engineering and sampling techniques have a strong influence on the performance of
LLMs. Prompt engineering is the process of designing and refining the text inputs (prompts)
that you feed into an LLM to achieve desired and relevant outputs. Sampling techniques
determine the way in which output tokens are chosen and influence the correctness,
creativity and diversity of the resulting output. We next discuss different variants of prompt
engineering and sampling techniques as well as touch on some important parameters that
can have a significant impact on LLM performance.
Prompt engineering
LLMs are very powerful, but they still need guidance to unleash their full potential. Prompt
engineering is a critical component in guiding an LLM to yield desired outputs. This might
include grounding the model to yield factual responses or unleashing the creativity of the
model to tell a story or write a song. Examples of prompt engineering include providing
clear instructions to the LLM, giving examples, using keywords, and formatting to emphasize
important information, providing additional background details etc.
You will often hear the terms zero-shot, few-shot, and chain-of-thought prompting in the
context of prompt engineering. We define these terms below:
•
Few-shot prompting: This is when you provide the LLM with a task description, as well
as a few (e.g. three to five) carefully chosen examples, that will help guide the LLM's
response. For example, you might provide the model with the name of a few countries
and their capital cities, then ask it to generate the capital for a new country that isn't in
the examples.
February 2025
52
Foundational Large Language Models & Text Generation
•
•
Zero-shot prompting: This is when you provide the LLM directly with a prompt with
instructions. You usually give the LLM a task description and the LLM relies heavily on its
existing knowledge to output the correct response. This requires no additional data or
examples, hence the name ‘Zero-shot' but can be less reliable than few-shot prompting.
Chain-of-thought prompting: This technique aims to improve performance on complex
reasoning tasks. Rather than simply asking the LLM a question, you provide a prompt
that demonstrates how to solve similar problems using step-by-step reasoning. The
LLM then generates its own chain of thought for the new problem, breaking it down into
smaller steps and explaining its reasoning. Finally, it provides an answer based on its
reasoning process.
Prompt engineering is an active area of research.
Sampling Techniques and Parameters
A variety of sampling techniques can be employed to determine how the model chooses
the next token in a sequence. They are essential for controlling the quality, creativity, and
diversity of the LLM's output. The following is a breakdown of different sampling techniques
and their important parameters:
•
•
•
Greedy search50: Selects the token with the highest probability at each step. This is the
simplest option but it can lead to repetitive and predictable outputs.
Random sampling:50 Selects the next token according to the probability distribution, where
each token is sampled proportionally to its predicted probability. This can produce more
surprising and creative text, but also a higher chance of nonsensical output.
Temperature sampling:50 Adjusts the probability distribution by a temperature parameter.
Higher temperatures promote diversity, lower temperatures favor high-probability tokens.
February 2025
53
Foundational Large Language Models & Text Generation
•
Top-K sampling: Randomly samples from the top K most probable tokens. The value of K
controls the degree of randomness.
Top-P sampling (nucleus sampling):51 Samples from a dynamic subset of tokens whose
cumulative probability adds up to P. This allows the model to adapt the number of potential
candidates depending on its confidence, favoring more diversity when uncertain and
focusing on a smaller set of highly probable words when confident.
Best-of-N sampling: Generates N separate responses and selects the one deemed best
according to a predetermined metric (e.g., a reward model or a logical consistency check).
This is particularly useful for short snippets or situations where logic and reasoning
are key.
By combining prompt engineering with sampling techniques and correctly calibrated
hyperparameters, you can greatly influence the LLM's response, making it more relevant,
creative, and consistent for your specific needs.
Until now, we have seen the various types of LLM architectures, their underlying technology,
as well as the approaches used to train, tune, and adapt these models for various tasks. Let's
now look at some key research about how the decoding process in LLMs can be sped up
considerably to generate faster responses.
Task-based Evaluation
The emergence of LLMs has reduced the obstacles to building Al applications, but moving
from MVP to production introduces challenges such as prompt engineering, model selection,
and performance monitoring. A tailored evaluation framework is essential for navigating
LLM application development by validating functionality and user experience, identifying
February 2025
54
Foundational Large Language Models & Text Generation
Quantization
LLMs are fundamentally composed of multiple numerical matrices (a.k.a the model weights).
During inference, matrix operations are then applied to these model weights to produce
numerical outputs (a.k.a activations). Quantization is the process of decreasing the numerical
precision in which weights and activations are stored, transferred and operated upon. The
default representation of weights and activations is usually 32 bits floating numbers, with
quantization we can drop the precision to 8 or even 4 bit integers.
Quantization has multiple performance benefits, it reduces the memory footprint of
the model, allowing to fit larger models on the same hardware, it also reduces the
communication overhead of weights and activations within one chip and across chips in
a distributed inference setup- therefore speeding up inference as communication is a
major contributor to latency. In addition, decreasing the precision of weights/activations
can enable faster arithmetic operations on these models as some accelerator hardware
(e.g. TPUs/GPUs) natively supports faster matrix multiplication operations for some lower
precision representations.
Quantization's impact on quality can be very mild to non-existent depending on the use
case and model. Further, in cases where quantisation might introduce a quality regression,
that regression can be small compared to the performance gain, therefore allowing for an
effective Quality vs Latency/Cost Tradeoff. For example, Benoit Jacob et al.55 reported a 2X
speed-up for a 2% drop in accuracy for the FaceDetection task on MobileNet SSD.
February 2025
60
Foundational Large Language Models & Text Generation
Distillation
Using a smaller model to perform a task is one of the most efficient inference optimization
techniques, however, smaller models can demonstrate significant regressions on quality
compared to their larger counterparts.
Distillation is a set of training techniques that targets improving the quality of a smaller model
(the student) using a larger model (the teacher). This method can be effective because larger
models outperform smaller ones even if both are trained on the same data, mainly due to
parametric capacity and training dynamics. The gap in performance continues as the training
dataset grows as illustrated by Figure 9.
It is worth noticing that even at low volumes of training data, large models can already
demonstrate better performance than the correspondingly trained smaller models, this fact
leads us to the first variant of distillation which is referred to as data distillation or model
compression.56 We use a large model which was trained on the data we have to generate
more synthetic data to train the smaller student model, the increase in data volume will help
move the the student further along the quality line compared to only training on the original
data. Synthetic data needs to be approached carefully as it needs to be of high quality and
can lead to negative effects otherwise.
February 2025
61
Foundational Large Language Models & Text Generation
Flash Attention
Scaled Dot-product Attention, which is the predominant attention mechanism in the
transformer architecture, is a quadratic operation on the input length. Optimizing the self-
attention calculation can bring significant latency and cost wins.
Flash Attention, introduced in by Tri Dao et al.62, optimizes the attention calculation by making
the attention algorithm IO Aware, particularly trying to minimize the amount of data we move
between the slow HBM (high bandwidth memory) to the faster memory tier (SRAM/VMEM) in
TPUs and GPUs. When calculating attention, the order of operations is changed and multiple
layers are fused so we can utilize the faster memory tiers as efficiently as possible.
Flash Attention is an exact algorithm, it maintains the numerical output of the attention
computation and can yield significant latency benefits due to reducing the IO overhead, Tri
Dao et al.62 showed 2-4X latency improvements in the attention computation.
Prefix Caching
One of the most compute intensive, and thus slowest, operations in LLM inference is
calculating the attention key and value scores (a.k.a KV) for the input we're passing to the
LLM, this operation is often referred to as prefill. The final output of prefill is what is termed
KV Cache which includes the attention key and value scores for each layer of the transformer
for the entire input. This cache is vital during the decoding phase which produces the output
tokens, the KV cache allows us to avoid recalculating attention scores for the input on each
autoregressive decode step.
Prefix Caching refers to the process of caching the KV Cache itself between subsequent
inference requests in order to reduce the latency and cost of the prefill operation. The way
the self-attention mechanism works makes reusing KV caches possible because tokens will
February 2025
63
Foundational Large Language Models & Text Generation
Speculative Decoding
The first phase of LLM inference, known as prefill, is compute bound due large matrix
operations on many tokens occurring in parallel. The second phase, known as decode, is
generally memory bound as tokens are auto-regressively decoded one at a time.
It is not easy to naively use additional parallel compute capacity to speed up decode
given the need to wait for the current token to be produced before we can calculate what
the next token should be (as per the self-attention mechanism), the decode process is
inherently serial.
February 2025
65
Foundational Large Language Models & Text Generation
Batching and Parallelization
Most of the optimization techniques we've discussed so far are specific to Machine Learning
and Transformer architecture in particular. However, much like any software system, there
are opportunities to improve throughput and latency through a combination of 1) batching
less compute-intensive operations (i.e. we can run multiple requests on the same hardware
simultaneously to better utilize the spare compute) and 2) parallelizing the more compute-
intensive parts of the computations (i.e. we can divide the computation and split it amongst
more hardware instances to get more compute capacity and therefore better latencies
Batching in LLMs is most useful on the decode side as we explained in the Speculative
Decoding section, decode is not compute-bound and therefore there's an opportunity
to batch more requests. We need to be careful that we batch computations in a way that
enables utilization of the spare capacity which is possible to do on accelerators (e.g. TPUs
and GPUs). We also need to make sure we remain within the memory limits, as decode is a
February 2025
67
Foundational Large Language Models & Text Generation
Applications
Large language models are revolutionizing the way we interact with and process information.
With their unprecedented ability to understand context and generate content, they're
transforming numerous applications in the worlds of text, code, images, audio and video.
Here we collected a few examples of application areas, but the reader should keep in mind
that this is not a comprehensive list and that many new ideas are emerging continuously
about how to best utilize the capabilities of these new tools. For more information about
optimally building and deploying functioning applications based on the following mentioned
use cases, refer to the subsequent whitepapers.
February 2025
68
`;
